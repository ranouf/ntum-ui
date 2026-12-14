import { randomUUID } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { applyChanges, readOptional } from './files.mjs';
import { renderFacade } from './facade.mjs';
import { configText, readConfig, setAlias } from './workspace.mjs';
import { installTailwind, prepareTailwind } from './tailwind.mjs';
import { validateOverride } from './contract.mjs';

export async function init(project, manifest) {
  const config =
    (await readOptional(project.configPath)) === null
      ? { version: manifest.version, project: project.name, overrides: [] }
      : await readConfig(project);
  const styles = await readFile(project.stylesPath, 'utf8');
  const tailwind = await prepareTailwind(project, styles);
  const theme = join(project.facadeDirectory, 'theme');
  const relativeTheme = relative(dirname(project.stylesPath), theme).split(sep).join('/');
  const prefix = relativeTheme.startsWith('.') ? relativeTheme : `./${relativeTheme}`;
  const imports = [
    ...tailwind.imports,
    "@import 'ntum-ui/theme/tokens.css';",
    "@import 'ntum-ui/theme/tailwind.css';",
    `@import '${prefix}/colors.css';`,
    `@import '${prefix}/tokens.css';`,
  ];
  const additions = imports.filter((line) => !styles.includes(line));
  const existingImports = [...styles.matchAll(/^@import[^;]+;/gm)];
  const insertAt = existingImports.length
    ? existingImports.at(-1).index + existingImports.at(-1)[0].length
    : 0;
  const updatedStyles = additions.length
    ? `${styles.slice(0, insertAt)}${insertAt ? '\n' : ''}${additions.join('\n')}\n${styles.slice(insertAt).replace(/^\n/, '')}`
    : styles;
  const changes = [
    {
      path: project.tsconfigPath,
      content: setAlias(await readFile(project.tsconfigPath, 'utf8'), project),
    },
    {
      path: project.stylesPath,
      content: updatedStyles,
    },
  ];
  if (tailwind.postcssChange) changes.push(tailwind.postcssChange);
  for (const [path, content] of [
    [project.configPath, configText(config)],
    [project.facadePath, renderFacade(manifest, config.overrides)],
    [join(theme, 'colors.css'), '/* Override NtumUI brand colors here. */\n'],
    [join(theme, 'tokens.css'), '/* Override NtumUI semantic tokens here. */\n'],
  ])
    if ((await readOptional(path)) === null) changes.push({ path, content });
  await installTailwind(project, tailwind.missing);
  await applyChanges(changes);
  await mkdir(join(project.facadeDirectory, 'components'), { recursive: true });
  return `Initialized ${project.name}`;
}

export async function add(project, manifest, packageRoot, name) {
  const component = manifest.components[name];
  if (!component) throw new Error(`Unknown component: ${name}`);
  const config = await readConfig(project);
  if (config.version !== manifest.version) {
    throw new Error(
      `Installed package is ${manifest.version}, but this facade is ${config.version}; run ntum-ui sync`,
    );
  }
  if (config.overrides.includes(name)) throw new Error(`${name} is already a local override`);
  const changes = [];
  for (const file of component.files) {
    const path = join(project.facadeDirectory, 'components', name, file);
    if ((await readOptional(path)) !== null) throw new Error(`Refusing to overwrite ${path}`);
    const template = await readFile(
      join(packageRoot, 'registry', 'components', name, file),
      'utf8',
    );
    changes.push({
      path,
      content: template.replace(
        /from ['"](?:\.\/button\.types|\.\.\/(?:button\/button\.component|button\/button\.types|calendar\/calendar\.component))['"]/g,
        "from 'ntum-ui'",
      ),
    });
  }
  config.overrides.push(name);
  config.overrides.sort();
  changes.push({ path: project.configPath, content: configText(config) });
  changes.push({ path: project.facadePath, content: renderFacade(manifest, config.overrides) });
  await applyChanges(changes);
  return `Added local ${name}`;
}

export async function remove(project, manifest, name) {
  const component = manifest.components[name];
  if (!component) throw new Error(`Unknown component: ${name}`);
  const config = await readConfig(project);
  if (!config.overrides.includes(name)) throw new Error(`${name} is not a local override`);
  const backup = join(
    project.facadeDirectory,
    'backups',
    `${name}-${new Date().toISOString().replace(/[:.]/g, '-')}-${randomUUID().slice(0, 8)}`,
  );
  const changes = [];
  for (const file of component.files) {
    const path = join(project.facadeDirectory, 'components', name, file);
    const content = await readOptional(path);
    if (content !== null) {
      changes.push({ path: join(backup, file), content });
      changes.push({ path, content: null });
    }
  }
  config.overrides = config.overrides.filter((item) => item !== name);
  changes.push({ path: project.configPath, content: configText(config) });
  changes.push({ path: project.facadePath, content: renderFacade(manifest, config.overrides) });
  await applyChanges(changes);
  return `Restored official ${name}; backup: ${relative(project.root, backup)}`;
}

export async function status(project) {
  const config = await readConfig(project);
  return config.overrides.length
    ? config.overrides.join('\n')
    : 'All components use the official package';
}

export async function sync(project, manifest, packageRoot) {
  const config = await readConfig(project);
  for (const name of config.overrides) {
    if (!manifest.components[name]) throw new Error(`Installed package no longer contains ${name}`);
    await validateOverride(project, manifest, packageRoot, name);
  }
  config.version = manifest.version;
  await applyChanges([
    { path: project.configPath, content: configText(config) },
    { path: project.facadePath, content: renderFacade(manifest, config.overrides) },
  ]);
  return `Synchronized ${project.name} with ntum-ui ${manifest.version}`;
}

export async function doctor(project, manifest, packageRoot) {
  const config = await readConfig(project);
  const errors = [];
  const tsconfig = await readFile(project.tsconfigPath, 'utf8');
  try {
    if (setAlias(tsconfig, project) !== tsconfig) errors.push('@ntum-ui alias is missing');
  } catch (error) {
    errors.push(error.message);
  }
  if (config.version !== manifest.version)
    errors.push(`Facade version ${config.version} differs from package ${manifest.version}`);
  if (
    config.overrides.every((name) => manifest.components[name]) &&
    (await readOptional(project.facadePath)) !== renderFacade(manifest, config.overrides)
  )
    errors.push('Generated facade is out of sync');
  for (const name of config.overrides) {
    const component = manifest.components[name];
    if (!component) {
      errors.push(`Unknown override: ${name}`);
      continue;
    }
    if (
      (await readOptional(join(project.facadeDirectory, 'components', name, component.entry))) ===
      null
    ) {
      errors.push(`Missing local component: ${name}`);
    } else {
      try {
        await validateOverride(project, manifest, packageRoot, name);
      } catch (error) {
        errors.push(error.message);
      }
    }
  }
  if (errors.length) throw new Error(errors.join('\n'));
  return `${project.name}: NtumUI configuration is healthy`;
}

export async function diff(project, manifest, packageRoot, name) {
  const component = manifest.components[name];
  if (!component) throw new Error(`Unknown component: ${name}`);
  const config = await readConfig(project);
  if (!config.overrides.includes(name)) throw new Error(`${name} is not a local override`);
  const output = [];
  for (const file of component.files) {
    const official = (
      await readFile(join(packageRoot, 'registry', 'components', name, file), 'utf8')
    ).replace(/from ['"]\.\/button\.types['"]/g, "from 'ntum-ui'");
    const local = await readOptional(join(project.facadeDirectory, 'components', name, file));
    if (local === official) continue;
    output.push(`--- official/${file}`, `+++ local/${file}`);
    if (local === null) {
      output.push('(local file missing)');
      continue;
    }
    const before = official.split('\n');
    const after = local.split('\n');
    while (before.length && after.length && before[0] === after[0]) {
      before.shift();
      after.shift();
    }
    while (before.length && after.length && before.at(-1) === after.at(-1)) {
      before.pop();
      after.pop();
    }
    output.push(...before.map((line) => `-${line}`), ...after.map((line) => `+${line}`));
  }
  return output.length ? output.join('\n') : `${name}: no local changes`;
}
