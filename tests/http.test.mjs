import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import net from 'node:net';
const valid = {
  name: 'Test Guest',
  email: 'guest@example.com',
  phone: '7165550100',
  event_date: '2030-05-05',
  event_type: 'Wedding',
  message: 'Testing the local booking transport for 50 guests.',
};
async function port() {
  const server = net.createServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const p = server.address().port;
  await new Promise((r) => server.close(r));
  return p;
}
async function launch(directory, config, mail = true) {
  const p = await port();
  const origin = `http://127.0.0.1:${p}`;
  const child = spawn(
    'php',
    [
      '-d',
      `error_log=${join(directory, 'php-error.log')}`,
      '-d',
      `sendmail_path=${mail ? `php ${resolve('tests/capture-mail.php')}` : '/usr/bin/false'}`,
      '-S',
      `127.0.0.1:${p}`,
      '-t',
      resolve('dist'),
    ],
    {
      env: {
        ...process.env,
        BBQ_CONFIG_FILE: config || join(directory, 'missing.php'),
        BBQ_RATE_DIR: join(directory, `rates-${p}`),
        BBQ_TEST_MAIL_FILE: join(directory, 'message.eml'),
      },
      stdio: 'ignore',
    },
  );
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(origin)).ok) return { origin, child };
    } catch {}
    await new Promise((r) => setTimeout(r, 50));
  }
  child.kill();
  throw new Error('PHP server did not start');
}
const post = (origin, data = valid, headers = {}) =>
  fetch(origin + '/form-handler.php', {
    method: 'POST',
    body: new URLSearchParams(data),
    headers: { Accept: 'application/json', ...headers },
    redirect: 'manual',
  });
test('portal outages return a safe reference matching the server log', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'bbq-diagnostics-'));
  const { origin, child } = await launch(dir);
  try {
    const response = await fetch(origin + '/portal-api.php?action=session');
    assert.equal(response.status, 503);
    const payload = await response.json();
    const reference = response.headers.get('X-Request-ID');
    assert.match(reference, /^[a-f0-9]{32}$/);
    assert.equal(payload.requestId, reference);
    const log = await readFile(join(dir, 'php-error.log'), 'utf8');
    assert.ok(log.includes(reference));
    assert.ok(log.includes('"service":"bbq-portal"'));
    assert.ok(!JSON.stringify(payload).includes(dir));
    assert.ok(!JSON.stringify(payload).includes('SQLSTATE'));
  } finally {
    child.kill();
    await rm(dir, { recursive: true, force: true });
  }
});
test('HTTP handler validates, sends to captured mail, rate-limits, and redirects', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'bbq-http-'));
  const { origin, child } = await launch(dir);
  try {
    let r = await fetch(origin + '/form-handler.php', { headers: { Accept: 'application/json' } });
    assert.equal(r.status, 405);
    r = await post(origin, { ...valid, 'name[]': 'nested', name: undefined });
    assert.equal(r.status, 422);
    r = await post(origin, { ...valid, event_date: '2030-02-30' });
    assert.equal(r.status, 422);
    r = await post(origin, valid, { Origin: 'https://unrelated.example' });
    assert.equal(r.status, 403);
    r = await post(origin, { ...valid, website: 'bot' });
    assert.equal(r.status, 200);
    r = await post(origin, { ...valid, message: 'x'.repeat(21000) });
    assert.equal(r.status, 413);
    r = await post(origin);
    assert.equal(r.status, 200);
    assert.equal((await r.json()).ok, true);
    const mail = await readFile(join(dir, 'message.eml'), 'utf8');
    assert.match(mail, /guest@example.com/);
    assert.match(mail, /bigbellybarbeque@yahoo.com/);
    assert.match(mail, /no-reply@bigbellybarbeque.com/);
    assert.match(mail, /Testing the local booking transport/);
    r = await post(origin, valid, { Accept: 'text/html' });
    assert.equal(r.status, 303);
    assert.equal(r.headers.get('location'), 'thank-you.html');
    for (let i = 0; i < 3; i++) assert.equal((await post(origin)).status, 200);
    r = await post(origin);
    assert.equal(r.status, 429);
    assert.equal(r.headers.get('retry-after'), '900');
  } finally {
    child.kill();
    await rm(dir, { recursive: true, force: true });
  }
});
test('mail failure is honest; normal POST escapes and retains entered values', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'bbq-failure-'));
  const { origin, child } = await launch(dir, null, false);
  try {
    let r = await post(origin);
    assert.equal(r.status, 503);
    assert.equal((await r.json()).ok, false);
    r = await post(
      origin,
      { ...valid, message: '<script>alert("test")</script> & event details', phone: '123' },
      { Accept: 'text/html' },
    );
    const html = await r.text();
    assert.equal(r.status, 422);
    assert.ok(html.includes('&lt;script&gt;'));
    assert.ok(!html.includes('<script>alert'));
    assert.ok(html.includes('value="Test Guest"'));
    assert.ok(html.includes('<option selected>Wedding</option>'));
    assert.match(html, /10–15 digits/);
  } finally {
    child.kill();
    await rm(dir, { recursive: true, force: true });
  }
});
test('configured SMTP failure returns 503 rather than a fake success', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'bbq-smtp-'));
  const config = join(dir, 'config.php');
  await writeFile(
    config,
    "<?php return ['transport'=>'smtp','smtp_host'=>'127.0.0.1','smtp_port'=>1,'smtp_encryption'=>'smtps','smtp_username'=>'test','smtp_password'=>'test'];",
  );
  const { origin, child } = await launch(dir, config);
  try {
    const r = await post(origin);
    assert.equal(r.status, 503);
    assert.equal((await r.json()).ok, false);
  } finally {
    child.kill();
    await rm(dir, { recursive: true, force: true });
  }
});
