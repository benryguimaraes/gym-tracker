// The offline copy's version is a fingerprint of the app's files.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const docs = new URL('../docs/', import.meta.url);
const sw = new URL('sw.js', docs);
const LINE = /const VERSION = '.*';/;

export const source = () => readFileSync(sw, 'utf8');
const drawings = () => source().match(/DRAWINGS = `([^`]+)`/)[1].trim().split(/\s+/).flatMap((id) => [`img/${id}-1.webp`, `img/${id}-2.webp`]);
export const files = () => [...[...source().match(/FILES = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => (m[1] === './' ? 'index.html' : m[1])), ...drawings()];
export function fingerprint() {
  const hash = createHash('sha256').update(source().replace(LINE, ''));
  for (const f of files()) hash.update(readFileSync(new URL(f, docs)));
  return hash.digest('hex').slice(0, 12);
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  writeFileSync(sw, source().replace(LINE, `const VERSION = '${fingerprint()}';`));
  console.log('Offline copy version:', fingerprint());
}
