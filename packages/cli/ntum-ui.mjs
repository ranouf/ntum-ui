#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(await readFile(join(packageRoot, 'registry', 'manifest.json'), 'utf8'));
const command = process.argv[2] ?? 'help';

if (command === 'list') {
  process.stdout.write(Object.keys(manifest.components).sort().join('\n') + '\n');
} else if (command === 'help' || command === '--help' || command === '-h') {
  process.stdout.write('NtumUI CLI\n\nCommands: list\n');
} else {
  process.stderr.write(`Unknown NtumUI command: ${command}\n`);
  process.exitCode = 1;
}
