// Recomputes the SHELL_REV hash in sw.js from the bytes of every precached shell file.
// Run without flags to print the current hash, or with --write to update sw.js.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const swPath = path.join(ROOT, 'sw.js');
const sw = await readFile(swPath, 'utf8');
const block = sw.match(/const SHELL = \[([\s\S]*?)\];/);
if (!block) throw new Error('sw.js has no SHELL list');
const shell = [...block[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);

const hash = createHash('sha256');
for (const ref of shell) {
  const rel = ref === './' ? 'index.html' : ref.replace(/^\.\//, '');
  const buf = await readFile(path.join(ROOT, rel));
  hash.update(ref + '\0' + buf.length + '\0');
  hash.update(buf);
}
const rev = hash.digest('hex').slice(0, 12);

if (process.argv.includes('--write')) {
  const next = sw.replace(/const SHELL_REV = '[^']*';/, "const SHELL_REV = '" + rev + "';");
  await writeFile(swPath, next);
  console.log('SHELL_REV -> ' + rev + ' (remember to bump VERSION when the shell changes)');
} else {
  console.log(rev);
}
