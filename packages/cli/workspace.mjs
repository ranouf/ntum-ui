import { readFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import process from 'node:process';
import { applyEdits, modify, parse } from 'jsonc-parser';
import { inside, readOptional } from './files.mjs';

export async function selectProject(requested) {
  let root = process.cwd();
  while ((await readOptional(join(root, 'angular.json'))) === null) {
    const parent = dirname(root);
    if (parent === root) throw new Error('No angular.json found');
    root = parent;
  }
  root = resolve(root);
  const workspace = parse(await readFile(join(root, 'angular.json'), 'utf8'));
  const apps = Object.entries(workspace.projects ?? {}).filter(
    ([, value]) => value.projectType === 'application',
  );
  const selected = requested
    ? apps.find(([name]) => name === requested)
    : apps.length === 1
      ? apps[0]
      : null;
  if (!selected)
    throw new Error(
      requested
        ? `Unknown application: ${requested}`
        : 'Use --project for a multi-application workspace',
    );
  const [name, definition] = selected;
  const options = (definition.architect?.build ?? definition.targets?.build)?.options;
  if (!options?.tsConfig || !Array.isArray(options.styles))
    throw new Error(`Incomplete build configuration for ${name}`);
  const css = options.styles
    .map((item) => (typeof item === 'string' ? item : item.input))
    .find((item) => item?.endsWith('.css'));
  if (!css) throw new Error(`No CSS entrypoint for ${name}`);
  const sourceRoot = definition.sourceRoot ?? join(definition.root ?? '', 'src');
  const facadeDirectory = inside(root, join(sourceRoot, 'app', 'ntum-ui'));
  return {
    name,
    root,
    facadeDirectory,
    facadePath: join(facadeDirectory, 'index.ts'),
    configPath: join(facadeDirectory, 'ntum-ui.json'),
    tsconfigPath: inside(root, options.tsConfig),
    stylesPath: inside(root, css),
  };
}

export function setAlias(source, project) {
  const relativeAlias = relative(dirname(project.tsconfigPath), project.facadePath)
    .split(sep)
    .join('/');
  const alias = relativeAlias.startsWith('.') ? relativeAlias : `./${relativeAlias}`;
  const current = parse(source).compilerOptions?.paths?.['@ntum-ui'];
  if (current && JSON.stringify(current) !== JSON.stringify([alias]))
    throw new Error('@ntum-ui already points elsewhere');
  return current
    ? source
    : applyEdits(
        source,
        modify(source, ['compilerOptions', 'paths', '@ntum-ui'], [alias], {
          formattingOptions: { insertSpaces: true, tabSize: 2, eol: '\n' },
        }),
      );
}

export async function readConfig(project) {
  const source = await readOptional(project.configPath);
  if (source === null) throw new Error(`Run ntum-ui init for ${project.name}`);
  const config = JSON.parse(source);
  if (config.project !== project.name || !Array.isArray(config.overrides))
    throw new Error('Invalid NtumUI configuration');
  return config;
}

export const configText = (config) => JSON.stringify(config, null, 2) + '\n';
