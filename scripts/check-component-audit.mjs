import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { stdout } from 'node:process';

const root = resolve(import.meta.dirname, '..');
const registry = JSON.parse(
  await readFile(resolve(root, 'packages/registry/components.json'), 'utf8'),
);
const audit = await readFile(resolve(root, 'docs/COMPONENT_AUDIT.md'), 'utf8');
const rows = [
  ...audit.matchAll(/^\|\s+([a-z][a-z-]+)\s+\|\s+(Recorded|In progress|Pending)\s+\|/gm),
].map(([, name]) => name);
const registryNames = Object.keys(registry.components);
const missing = registryNames.filter((name) => !rows.includes(name));
const extra = rows.filter((name) => !registryNames.includes(name));
const duplicate = rows.filter((name, index) => rows.indexOf(name) !== index);

if (missing.length || extra.length || duplicate.length) {
  throw new Error(
    `Component audit mismatch: missing=${missing.join(', ') || 'none'}; extra=${extra.join(', ') || 'none'}; duplicate=${duplicate.join(', ') || 'none'}`,
  );
}

stdout.write(`Component audit tracks ${rows.length} registry components.\n`);
