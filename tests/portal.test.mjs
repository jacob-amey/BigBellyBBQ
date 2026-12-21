import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import net from 'node:net';
const config = process.env.BBQ_TEST_CONFIG;
if (process.env.CI === 'true' && !config) {
  throw new Error('CI requires BBQ_TEST_CONFIG');
}
test(
  'MariaDB portal: authentication, CSRF, persistence, search, transactions, conflicts, logout, revocation and throttling',
  { skip: !config },
  async () => {
    const dir = await mkdtemp(join(tmpdir(), 'bbq-portal-test-'));
    const testConfig = join(dir, 'config.php');
    // Append a unique rate directory without changing the user's configuration.
    const phpQuote = (s) => "'" + s.replaceAll('\\', '\\\\').replaceAll("'", "\\'") + "'";
    await writeFile(
      testConfig,
      `<?php $c=require ${phpQuote(resolve(config))};$c['rate_dir']=${phpQuote(join(dir, 'rates'))};return $c;`,
    );
    const env = {
      ...process.env,
      BBQ_CONFIG_FILE: testConfig,
      BBQ_RATE_DIR: join(dir, 'public-rates'),
    };
    const fixture = (command) =>
      execFileSync('php', ['tests/portal-fixture.php', command], { env, stdio: 'pipe' });
    fixture('setup');
    const socket = net.createServer();
    await new Promise((r) => socket.listen(0, '127.0.0.1', r));
    const port = socket.address().port;
    await new Promise((r) => socket.close(r));
    const origin = `http://127.0.0.1:${port}`;
    const child = spawn(
      'php',
      ['-d', 'sendmail_path=/usr/bin/false', '-S', `127.0.0.1:${port}`, '-t', 'dist'],
      { env, stdio: 'ignore' },
    );
    let cookie = '',
      csrf = '';
    const references = new Set();
    async function api(action, data, extra = {}) {
      const response = await fetch(`${origin}/portal-api.php?action=${action}`, {
        method: data ? 'POST' : 'GET',
        headers: {
          Cookie: cookie,
          ...(data ? { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf } : {}),
          ...extra,
        },
        body: data ? JSON.stringify(data) : undefined,
      });
      if (response.headers.get('set-cookie'))
        cookie = response.headers.get('set-cookie').split(';')[0];
      const payload = await response.json();
      const reference = response.headers.get('X-Request-ID');
      assert.match(reference, /^[a-f0-9]{32}$/);
      assert.ok(!references.has(reference), 'Each request has its own support reference');
      references.add(reference);
      if (!response.ok) assert.equal(payload.requestId, reference);
      if (payload.csrf) csrf = payload.csrf;
      return { response, payload };
    }
    try {
      for (let i = 0; i < 60; i++) {
        try {
          if ((await fetch(origin)).ok) break;
        } catch {}
        await new Promise((r) => setTimeout(r, 50));
      }
      let result = await api('session');
      assert.equal(result.response.status, 200);
      assert.equal(result.payload.user, null);
      assert.equal(csrf.length, 64);
      assert.match(result.response.headers.get('set-cookie'), /HttpOnly/i);
      assert.match(result.response.headers.get('set-cookie'), /SameSite=Strict/i);
      assert.match(result.response.headers.get('cache-control'), /no-store/);
      assert.equal((await api('inquiries')).response.status, 401);
      assert.equal(
        (await api('update', { id: 1, version: 1, status: 'booked', notes: '' })).response.status,
        401,
      );
      const credentials = {
        email: 'integration-test@example.com',
        password: 'Test-Only-Password-2026!',
      };
      assert.equal(
        (await api('login', credentials, { 'X-CSRF-Token': 'forged' })).response.status,
        403,
      );
      assert.equal(
        (await api('login', { ...credentials, password: 'wrong' })).response.status,
        401,
      );
      const before = cookie;
      result = await api('login', { ...credentials, email: '  INTEGRATION-TEST@example.com  ' });
      assert.equal(result.response.status, 200);
      assert.notEqual(cookie, before);
      assert.equal(result.payload.user.name, 'Integration Test');
      const saved = await fetch(`${origin}/form-handler.php`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams({
          name: 'Integration Test Guest',
          email: credentials.email,
          phone: '7165550100',
          event_date: '2030-05-05',
          event_type: 'Wedding',
          message: 'Local database integration test with intentionally disabled email.',
        }),
      });
      assert.equal(saved.status, 200, 'Database persistence succeeds despite email outage');
      result = await api('inquiries&q=integration-test%40example.com');
      assert.equal(result.payload.total, 1);
      const id = result.payload.items[0].id;
      assert.equal(result.payload.items[0].email_status, 'failed');
      result = await api(`inquiry&id=${id}`);
      assert.equal(
        result.payload.item.message,
        'Local database integration test with intentionally disabled email.',
      );
      const version = result.payload.item.version;
      assert.equal(
        (await api('update', { id, version, status: 'forged', notes: '' })).response.status,
        422,
      );
      assert.equal(
        (
          await api('update', {
            id,
            version,
            status: 'contacted',
            notes: 'Call back about the menu.',
          })
        ).response.status,
        200,
      );
      assert.equal(
        (await api('update', { id, version, status: 'closed', notes: 'Stale draft' })).response
          .status,
        409,
      );
      result = await api(`inquiry&id=${id}`);
      assert.equal(result.payload.item.status, 'contacted');
      assert.equal(result.payload.item.notes, 'Call back about the menu.');
      assert.equal(result.payload.activity.length, 1);
      assert.equal(
        (await api('inquiries&status=new&q=integration-test%40example.com')).payload.total,
        0,
      );
      assert.equal((await api('inquiries&q=%25%27%20OR%201%3D1--')).payload.total, 0);
      assert.equal((await api('inquiries&page=-1')).response.status, 422);
      assert.equal((await api('inquiry&id=99999999')).response.status, 404);
      fixture('paginate');
      result = await api('inquiries&q=integration-test%40example.com');
      assert.equal(result.payload.total, 22);
      assert.equal(result.payload.items.length, 20);
      result = await api('inquiries&q=integration-test%40example.com&page=2');
      assert.equal(result.payload.items.length, 2);
      assert.equal((await api('logout', {})).response.status, 200);
      assert.equal((await api(`inquiry&id=${id}`)).response.status, 401);
      assert.equal((await api('login', credentials)).response.status, 200);
      fixture('revoke');
      assert.equal((await api('inquiries')).response.status, 401);
      assert.equal((await api('login', credentials)).response.status, 200);
      await api('logout', {});
      assert.equal(
        (await api('login', { ...credentials, password: 'wrong' })).response.status,
        401,
      );
      result = await api('login', credentials);
      assert.equal(result.response.status, 429);
      assert.equal(result.response.headers.get('retry-after'), '900');
    } finally {
      child.kill();
      fixture('cleanup');
      await rm(dir, { recursive: true, force: true });
    }
  },
);
