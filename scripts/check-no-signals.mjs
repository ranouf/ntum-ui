import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import process from 'node:process';

const sourceRoots = ['packages/angular/src', 'apps/docs/src', 'apps/playground/src'];
const forbidden = /\b(?:signal|computed|effect|toSignal)\s*\(/;
const violations = [];

async function inspect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await inspect(path);
    } else if (entry.name.endsWith('.ts')) {
      const source = await readFile(path, 'utf8');
      if (forbidden.test(source)) violations.push(path);
    }
  }
}

for (const root of sourceRoots) await inspect(root);
if (violations.length) {
  process.stderr.write(
    'Angular Signals are not allowed in NtumUI sources:\n' + violations.join('\n') + '\n',
  );
  process.exitCode = 1;
}
