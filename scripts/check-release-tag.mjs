import { readFile } from 'node:fs/promises';
import process from 'node:process';

const manifest = JSON.parse(await readFile('packages/angular/package.json', 'utf8'));
const tag = process.env['GITHUB_REF_NAME'];
if (!tag || !/^v\d+\.\d+\.\d+$/.test(tag) || tag !== `v${manifest.version}`) {
  throw new Error(
    `Release tag ${tag ?? '(missing)'} must match package version v${manifest.version}`,
  );
}
process.stdout.write(`Release tag ${tag} matches the package.\n`);
