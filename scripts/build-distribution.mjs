import { chmod, copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const output = join(root, 'dist', 'ntum-ui');
const packageManifest = JSON.parse(await readFile(join(output, 'package.json'), 'utf8'));
const registry = JSON.parse(
  await readFile(join(root, 'packages', 'registry', 'components.json'), 'utf8'),
);

for (const [name, component] of Object.entries(registry.components)) {
  const destination = join(output, 'registry', 'components', name);
  await mkdir(destination, { recursive: true });
  for (const file of component.files) {
    await copyFile(join(root, component.sourceDirectory, file), join(destination, file));
  }
}

await mkdir(join(output, 'registry'), { recursive: true });
await writeFile(
  join(output, 'registry', 'manifest.json'),
  JSON.stringify({ version: packageManifest.version, components: registry.components }, null, 2) +
    '\n',
);

await mkdir(join(output, 'bin'), { recursive: true });
const executable = join(output, 'bin', 'ntum-ui.mjs');
await copyFile(join(root, 'packages', 'cli', 'ntum-ui.mjs'), executable);
await chmod(executable, 0o755);
