import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

// Transfer budgets catch accidental framework loading and asset growth in CI.
// These are gzip estimates; hosted transfer timing is measured separately.
test('public pages stay lightweight and keep the staff bundle isolated', async () => {
  let publicBytes = 0;
  for (const directory of ['css', 'js']) {
    for (const file of await readdir('dist/' + directory)) {
      publicBytes += gzipSync(await readFile(`dist/${directory}/${file}`)).byteLength;
    }
  }
  assert.ok(publicBytes < 20 * 1024, `Public CSS and JS: ${publicBytes} gzip bytes; budget 20 KiB`);
  const portalBytes = gzipSync(await readFile('dist/portal.js')).byteLength;
  assert.ok(portalBytes < 100 * 1024, `Staff bundle: ${portalBytes} gzip bytes; budget 100 KiB`);
  for (const route of ['index', 'menu', 'catering', 'about', 'gallery', 'contact']) {
    const html = await readFile(`dist/${route}.html`, 'utf8');
    assert.ok(!html.includes('src="portal.js"'), `${route} must not load React`);
    assert.ok(
      !/<script[^>]+src="https?:/.test(html),
      `${route} must not require third-party scripts`,
    );
  }
});
