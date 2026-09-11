import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('offline staff password helper generates a verifiable hash and rejects invalid input', () => {
  const password = 'Local-test-password-only!';
  const result = spawnSync('php', ['scripts/hash-password.php'], {
    input: `${password}\n${password}\n`,
    encoding: 'utf8',
  });
  assert.equal(result.status, 0);
  assert.match(result.stdout.trim(), /^\$2y\$/);
  const verify = spawnSync(
    'php',
    [
      '-r',
      '$hash=trim(stream_get_contents(STDIN)); exit(password_verify("Local-test-password-only!", $hash) ? 0 : 1);',
    ],
    { input: result.stdout },
  );
  assert.equal(verify.status, 0);
  for (const input of ['short\nshort\n', `${password}\nmismatch\n`]) {
    const rejected = spawnSync('php', ['scripts/hash-password.php'], { input, encoding: 'utf8' });
    assert.equal(rejected.status, 1);
    assert.equal(rejected.stdout, '');
  }
});
