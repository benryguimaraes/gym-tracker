// The offline copy has two versions, each a fingerprint of its files: the app, and the large files (food lists, drawings).
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const docs = new URL('../docs/', import.meta.url);
const sw = new URL('sw.js', docs);

export const source = () => readFileSync(sw, 'utf8');
const listed = (name) => [...source().match(new RegExp(`const ${name} = \\[([^\\]]+)\\]`))[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
export const files = {
  VERSION: () => listed('FILES').map((f) => (f === './' ? 'index.html' : f)),
  LARGE: () => [...listed('DATA'), ...source().match(/DRAWINGS = `([^`]+)`/)[1].trim().split(/\s+/).flatMap((id) => [`img/${id}-1.webp`, `img/${id}-2.webp`])],
};
const line = (name) => new RegExp(`const ${name} = '.*';`);

export function fingerprint(name) {
  const hash = createHash('sha256');
  if (name === 'VERSION') hash.update(source().replace(line('VERSION'), '')); // includes LARGE, so new large files reach phones too
  for (const f of files[name]()) hash.update(readFileSync(new URL(f, docs)));
  return hash.digest('hex').slice(0, 12);
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  for (const name of ['LARGE', 'VERSION']) {
    const value = fingerprint(name);
    writeFileSync(sw, source().replace(line(name), `const ${name} = '${value}';`));
    console.log(name, value);
  }
}
