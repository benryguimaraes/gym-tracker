import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { files, fingerprint, source } from '../tools/version.js';

test('the offline copy includes every app file', () => {
  const skip = /^(sw\.js|fonts|\.nojekyll|fonts[\\/]LICENSE|img|img[\\/]LICENSE\.md)$/;
  const there = readdirSync(new URL('../docs/', import.meta.url), { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => !skip.test(f));
  assert.deepEqual([...files()].sort(), there.sort());
});

test('the offline copy version is up to date (if not, run: npm run stamp)', () => {
  assert.ok(source().includes(`const VERSION = '${fingerprint()}';`));
});
