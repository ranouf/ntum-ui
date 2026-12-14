import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import process from 'node:process';
import { readOptional } from './files.mjs';

export async function prepareTailwind(project, styles) {
  const packageFile = JSON.parse(await readFile(join(project.root, 'package.json'), 'utf8'));
  const installed =
    packageFile.dependencies?.tailwindcss ?? packageFile.devDependencies?.tailwindcss;
  if (installed && !/^\^?4(?:\.|$)/.test(installed)) {
    throw new Error(`NtumUI requires Tailwind 4, but this workspace declares ${installed}`);
  }

  const dependencies = [
    ['tailwindcss', '^4.0.0'],
    ['@tailwindcss/postcss', '^4.0.0'],
    ['postcss', '^8.5.0'],
  ];
  const missing = dependencies
    .filter(([name]) => !packageFile.dependencies?.[name] && !packageFile.devDependencies?.[name])
    .map(([name, version]) => `${name}@${version}`);
  const postcssFiles = [
    '.postcssrc.json',
    '.postcssrc',
    'postcss.config.js',
    'postcss.config.cjs',
    'postcss.config.mjs',
  ];
  let postcssPath;
  let postcssSource;
  for (const file of postcssFiles) {
    const source = await readOptional(join(project.root, file));
    if (source !== null) {
      postcssPath = join(project.root, file);
      postcssSource = source;
      break;
    }
  }
  let postcssChange;
  if (!postcssPath) {
    postcssChange = {
      path: join(project.root, '.postcssrc.json'),
      content: JSON.stringify({ plugins: { '@tailwindcss/postcss': {} } }, null, 2) + '\n',
    };
  } else if (postcssPath.endsWith('.json')) {
    const config = JSON.parse(postcssSource);
    const configured = Array.isArray(config.plugins)
      ? config.plugins.includes('@tailwindcss/postcss')
      : Object.hasOwn(config.plugins ?? {}, '@tailwindcss/postcss');
    if (!configured) {
      config.plugins ??= {};
      if (Array.isArray(config.plugins)) config.plugins.push('@tailwindcss/postcss');
      else config.plugins['@tailwindcss/postcss'] = {};
      postcssChange = { path: postcssPath, content: JSON.stringify(config, null, 2) + '\n' };
    }
  } else if (!postcssSource.includes('@tailwindcss/postcss')) {
    throw new Error(`Add @tailwindcss/postcss to ${postcssPath} before running init`);
  }

  const imports = /@import\s+['"]tailwindcss(?:\/|['"])/.test(styles)
    ? []
    : [
        '@layer theme, base, components, utilities;',
        "@import 'tailwindcss/theme.css' layer(theme);",
        "@import 'tailwindcss/utilities.css' layer(utilities);",
      ];
  return { missing, postcssChange, imports };
}

export async function installTailwind(project, missing) {
  if (!missing.length) return;
  const npmCli = process.env['npm_execpath'];
  if (!npmCli)
    throw new Error('Run init through npx ntum-ui init to install Tailwind dependencies');
  await new Promise((resolveCommand, rejectCommand) => {
    const child = spawn(
      process.execPath,
      [npmCli, 'install', '--save-dev', '--no-audit', '--no-fund', ...missing],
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
}
