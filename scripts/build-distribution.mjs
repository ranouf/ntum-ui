import { chmod, copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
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

const cliSource = join(root, 'packages', 'cli');
const cliDestination = join(output, 'bin');
await mkdir(cliDestination, { recursive: true });
for (const file of await readdir(cliSource)) {
  if (file.endsWith('.mjs')) await copyFile(join(cliSource, file), join(cliDestination, file));
}
const executable = join(cliDestination, 'ntum-ui.mjs');
await chmod(executable, 0o755);

const schematicSource = join(root, 'packages', 'angular', 'schematics');
const schematicDestination = join(output, 'schematics');
await mkdir(join(schematicDestination, 'ng-add'), { recursive: true });
await copyFile(
  join(schematicSource, 'collection.json'),
  join(schematicDestination, 'collection.json'),
);
for (const file of ['index.cjs', 'schema.json']) {
  await copyFile(join(schematicSource, 'ng-add', file), join(schematicDestination, 'ng-add', file));
}
