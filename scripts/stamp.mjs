// Writes the list of files and a fingerprint of them into sw.js, so that devices fetch each new
// version and keep it for offline use. Run it before every commit: node scripts/stamp.mjs
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

export function stamp() {
  const files = ['index.html', 'manifest.webmanifest'];
  for (const dir of ['css', 'fonts', 'icons', 'js']) {
    for (const entry of readdirSync(root + dir, { recursive: true, withFileTypes: true })) {
      if (entry.isFile() && !entry.name.endsWith('.txt')) files.push(`${entry.parentPath}/${entry.name}`.slice(root.length));
    }
  }
  files.sort();
  const hash = createHash('sha256');
  for (const file of files) hash.update(file).update(readFileSync(root + file));
  const version = hash.digest('hex').slice(0, 12);
  return readFileSync(root + 'sw.js', 'utf8')
    .replace(/const VERSION = .*;/, `const VERSION = '${version}';`)
    .replace(/const FILES = \[[^\]]*\];/, `const FILES = [\n${files.map(f => `  '${f}',\n`).join('')}];`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(root + 'sw.js', stamp());
