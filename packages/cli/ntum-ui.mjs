#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { add, diff, doctor, init, remove, status, sync } from './commands.mjs';
import { selectProject } from './workspace.mjs';
import { update } from './update.mjs';

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(await readFile(join(packageRoot, 'registry', 'manifest.json'), 'utf8'));
const [command = 'help', ...arguments_] = process.argv.slice(2);

try {
  if (command === 'list') {
    process.stdout.write(Object.keys(manifest.components).sort().join('\n') + '\n');
  } else if (command === 'help' || command === '--help' || command === '-h') {
    process.stdout.write(
      'NtumUI CLI\n\nCommands: init, list, add <name>, remove <name>, status, diff <name>, sync, doctor, update\nOptions: --project <application>\n',
    );
  } else {
    const projectIndex = arguments_.indexOf('--project');
    const requested = projectIndex < 0 ? undefined : arguments_[projectIndex + 1];
    if (projectIndex >= 0 && !requested) throw new Error('--project requires an application name');
    const operands =
      projectIndex < 0
        ? arguments_
        : arguments_.filter((_, i) => i !== projectIndex && i !== projectIndex + 1);
    const project = await selectProject(requested);
    let result;
    if (command === 'init' && operands.length === 0) result = await init(project, manifest);
    else if (command === 'add' && operands.length === 1)
      result = await add(project, manifest, packageRoot, operands[0]);
    else if (command === 'remove' && operands.length === 1)
      result = await remove(project, manifest, operands[0]);
    else if (command === 'status' && operands.length === 0) result = await status(project);
    else if (command === 'sync' && operands.length === 0)
      result = await sync(project, manifest, packageRoot);
    else if (command === 'doctor' && operands.length === 0)
      result = await doctor(project, manifest, packageRoot);
    else if (command === 'diff' && operands.length === 1)
      result = await diff(project, manifest, packageRoot, operands[0]);
    else if (command === 'update' && operands.length <= 1)
      result = await update(project, packageRoot, operands[0]);
    else throw new Error(`Unknown or incomplete NtumUI command: ${command}`);
    process.stdout.write(result + '\n');
  }
} catch (error) {
  process.stderr.write(`NtumUI: ${error.message}\n`);
  process.exitCode = 1;
}
