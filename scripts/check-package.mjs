import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import process from 'node:process';

const packageRoot = join('dist', 'ntum-ui');
const manifest = JSON.parse(await readFile(join(packageRoot, 'package.json'), 'utf8'));
const requiredFiles = [
  'fesm2022/ntum-ui.mjs',
  'types/ntum-ui.d.ts',
  'theme/tokens.css',
  'theme/tailwind.css',
  'bin/ntum-ui.mjs',
  'bin/commands.mjs',
  'bin/contract.mjs',
  'bin/workspace.mjs',
  'bin/files.mjs',
  'bin/facade.mjs',
  'bin/update.mjs',
  'bin/tailwind.mjs',
  'schematics/collection.json',
  'schematics/ng-add/index.cjs',
  'schematics/ng-add/schema.json',
  'registry/manifest.json',
  'README.md',
  'LICENSE',
];

if (manifest.name !== 'ntum-ui') throw new Error('Unexpected package name');
if (manifest.repository?.url !== 'git+https://github.com/ranouf/ntum-ui.git') {
  throw new Error('Public source repository metadata is missing');
}
if (manifest.bin?.['ntum-ui'] !== './bin/ntum-ui.mjs') {
  throw new Error('The ntum-ui command is missing from package metadata');
}
if (manifest.exports?.['./theme/tokens.css'] !== './theme/tokens.css') {
  throw new Error('Theme CSS is missing from package exports');
}
if (manifest.exports?.['./theme/tailwind.css'] !== './theme/tailwind.css') {
  throw new Error('Tailwind CSS integration is missing from package exports');
}
for (const dependency of ['@angular/core', '@angular/common', '@angular/forms', 'rxjs']) {
  if (!manifest.peerDependencies?.[dependency]) {
    throw new Error(`${dependency} must be a peer dependency`);
  }
  if (manifest.dependencies?.[dependency]) {
    throw new Error(`${dependency} must not be bundled as a dependency`);
  }
}
for (const file of requiredFiles) {
  if (!(await stat(join(packageRoot, file))).isFile()) {
    throw new Error(`${file} is missing from the package`);
  }
}
const registry = JSON.parse(await readFile(join(packageRoot, 'registry', 'manifest.json'), 'utf8'));
if (registry.version !== manifest.version) throw new Error('Registry version differs from package');
for (const [name, component] of Object.entries(registry.components)) {
  for (const file of component.files) {
    if (!(await stat(join(packageRoot, 'registry', 'components', name, file))).isFile()) {
      throw new Error(`Missing ${name} template: ${file}`);
    }
  }
}
process.stdout.write('NtumUI package contents verified.\n');
