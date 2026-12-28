import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { files, fingerprint, source } from '../tools/version.js';

test('the offline copy includes every app file', () => {
  const skip = /^(sw\.js|fonts|img|data|\.nojekyll|.*LICENSE(\.md)?)$/;
  const there = readdirSync(new URL('../docs/', import.meta.url), { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => !skip.test(f));
  assert.deepEqual([...files.VERSION(), ...files.LARGE()].sort(), there.sort());
});

test('the offline copy versions are up to date (if not, run: npm run stamp)', () => {
  for (const name of ['LARGE', 'VERSION']) assert.ok(source().includes(`const ${name} = '${fingerprint(name)}';`), name);
});
