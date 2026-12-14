import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import process from 'node:process';
import { sync } from './commands.mjs';
import { readConfig } from './workspace.mjs';

export async function update(project, packageRoot, specifier = 'ntum-ui@latest') {
  await readConfig(project);
  const npmCli = process.env['npm_execpath'];
  if (!npmCli) throw new Error('Run update through npx ntum-ui update');
  if (!specifier.startsWith('ntum-ui@') && !specifier.endsWith('.tgz')) {
    throw new Error('Update requires an ntum-ui package version or archive');
  }
  await new Promise((resolveCommand, rejectCommand) => {
    const child = spawn(
      process.execPath,
      [npmCli, 'install', '--save', '--no-audit', '--no-fund', specifier],
      {
        cwd: project.root,
        stdio: 'inherit',
      },
    );
    child.on('error', rejectCommand);
    child.on('close', (code) =>
      code === 0 ? resolveCommand() : rejectCommand(new Error(`npm install failed (${code})`)),
    );
  });
  const nextManifest = JSON.parse(
    await readFile(join(packageRoot, 'registry', 'manifest.json'), 'utf8'),
  );
  return sync(project, nextManifest, packageRoot);
}
