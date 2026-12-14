const { posix } = require('node:path');
const { applyEdits, modify, parse } = require('jsonc-parser');
const { NodePackageInstallTask } = require('@angular-devkit/schematics/tasks');
const packageManifest = require('../../package.json');

function read(tree, path) {
  const content = tree.read(path);
  if (!content) throw new Error(`Missing Angular file: ${path}`);
  return content.toString('utf8');
}

function write(tree, path, content) {
  if (tree.exists(path)) tree.overwrite(path, content);
  else tree.create(path, content);
}

function safe(path) {
  const normalized = posix.normalize(path.replaceAll('\\', '/'));
  if (normalized.startsWith('../') || normalized === '..' || normalized.startsWith('/')) {
    throw new Error(`Path escapes Angular workspace: ${path}`);
  }
  return `/${normalized}`;
}

function ngAdd(options) {
  return (tree, context) => {
    const workspace = parse(read(tree, '/angular.json'));
    const apps = Object.entries(workspace.projects ?? {}).filter(
      ([, project]) => project.projectType === 'application',
    );
    const selected = options.project
      ? apps.find(([name]) => name === options.project)
      : apps.length === 1
        ? apps[0]
        : null;
    if (!selected)
      throw new Error(
        options.project
          ? `Unknown application: ${options.project}`
          : 'Use --project for a multi-application workspace',
      );
    const [name, project] = selected;
    const build = project.architect?.build ?? project.targets?.build;
    const settings = build?.options;
    if (!settings?.tsConfig || !Array.isArray(settings.styles))
      throw new Error(`Incomplete build configuration for ${name}`);
    const css = settings.styles
      .map((item) => (typeof item === 'string' ? item : item.input))
      .find((item) => item?.endsWith('.css'));
    if (!css) throw new Error(`No CSS entrypoint for ${name}`);

    const facade = safe(
      posix.join(project.sourceRoot ?? posix.join(project.root ?? '', 'src'), 'app', 'ntum-ui'),
    );
    const configPath = `${facade}/ntum-ui.json`;
    const facadePath = `${facade}/index.ts`;
    const tsconfigPath = safe(settings.tsConfig);
    const stylesPath = safe(css);
    const tsconfig = read(tree, tsconfigPath);
    const styles = read(tree, stylesPath);
    const packageText = read(tree, '/package.json');
    const consumerPackage = JSON.parse(packageText);
    const installedTailwind =
      consumerPackage.dependencies?.tailwindcss ?? consumerPackage.devDependencies?.tailwindcss;
    if (installedTailwind && !/^\^?4(?:\.|$)/.test(installedTailwind)) {
      throw new Error(
        `NtumUI requires Tailwind 4, but this workspace declares ${installedTailwind}`,
      );
    }
    let installTailwind = false;
    consumerPackage.devDependencies ??= {};
    for (const [dependency, version] of [
      ['tailwindcss', '^4.0.0'],
      ['@tailwindcss/postcss', '^4.0.0'],
      ['postcss', '^8.5.0'],
    ]) {
      if (
        !consumerPackage.dependencies?.[dependency] &&
        !consumerPackage.devDependencies[dependency]
      ) {
        consumerPackage.devDependencies[dependency] = version;
        installTailwind = true;
      }
    }
    const postcssFiles = [
      '/.postcssrc.json',
      '/.postcssrc',
      '/postcss.config.js',
      '/postcss.config.cjs',
      '/postcss.config.mjs',
    ];
    const postcssPath = postcssFiles.find((path) => tree.exists(path));
    if (postcssPath && postcssPath.endsWith('.json')) {
      const configured = JSON.parse(read(tree, postcssPath));
      const hasPlugin = Array.isArray(configured.plugins)
        ? configured.plugins.includes('@tailwindcss/postcss')
        : Object.hasOwn(configured.plugins ?? {}, '@tailwindcss/postcss');
      if (!hasPlugin) {
        configured.plugins ??= {};
        if (Array.isArray(configured.plugins)) configured.plugins.push('@tailwindcss/postcss');
        else configured.plugins['@tailwindcss/postcss'] = {};
        write(tree, postcssPath, JSON.stringify(configured, null, 2) + '\n');
      }
    } else if (postcssPath) {
      throw new Error(`Add @tailwindcss/postcss to ${postcssPath} before running ng add`);
    } else {
      tree.create(
        '/.postcssrc.json',
        JSON.stringify({ plugins: { '@tailwindcss/postcss': {} } }, null, 2) + '\n',
      );
    }
    const existing = tree.exists(configPath) ? JSON.parse(read(tree, configPath)) : null;
    if (existing && (existing.project !== name || !Array.isArray(existing.overrides)))
      throw new Error(`Invalid NtumUI configuration: ${configPath}`);
    const config = existing ?? { version: packageManifest.version, project: name, overrides: [] };

    const aliasPath = posix.relative(posix.dirname(tsconfigPath), facadePath);
    const alias = aliasPath.startsWith('.') ? aliasPath : `./${aliasPath}`;
    const current = parse(tsconfig).compilerOptions?.paths?.['@ntum-ui'];
    if (current && JSON.stringify(current) !== JSON.stringify([alias]))
      throw new Error('@ntum-ui already points elsewhere');
    const nextTsconfig = current
      ? tsconfig
      : applyEdits(
          tsconfig,
          modify(tsconfig, ['compilerOptions', 'paths', '@ntum-ui'], [alias], {
            formattingOptions: { insertSpaces: true, tabSize: 2, eol: '\n' },
          }),
        );

    const themePath = posix.relative(posix.dirname(stylesPath), `${facade}/theme`);
    const themePrefix = themePath.startsWith('.') ? themePath : `./${themePath}`;
    const imports = [
      ...(/@import\s+['"]tailwindcss(?:\/|['"])/.test(styles)
        ? []
        : [
            '@layer theme, base, components, utilities;',
            "@import 'tailwindcss/theme.css' layer(theme);",
            "@import 'tailwindcss/utilities.css' layer(utilities);",
          ]),
      "@import 'ntum-ui/theme/tokens.css';",
      "@import 'ntum-ui/theme/tailwind.css';",
      `@import '${themePrefix}/colors.css';`,
      `@import '${themePrefix}/tokens.css';`,
    ];
    const additions = imports.filter((line) => !styles.includes(line));
    const existingImports = [...styles.matchAll(/^@import[^;]+;/gm)];
    const insertAt = existingImports.length
      ? existingImports.at(-1).index + existingImports.at(-1)[0].length
      : 0;
    const nextStyles = additions.length
      ? `${styles.slice(0, insertAt)}${insertAt ? '\n' : ''}${additions.join('\n')}\n${styles.slice(insertAt).replace(/^\n/, '')}`
      : styles;

    if (nextTsconfig !== tsconfig) write(tree, tsconfigPath, nextTsconfig);
    if (nextStyles !== styles) write(tree, stylesPath, nextStyles);
    if (installTailwind) {
      write(tree, '/package.json', JSON.stringify(consumerPackage, null, 2) + '\n');
      context.addTask(new NodePackageInstallTask());
    }
    for (const [path, content] of [
      [configPath, JSON.stringify(config, null, 2) + '\n'],
      [facadePath, "export * from 'ntum-ui';\n"],
      [`${facade}/components/.gitkeep`, ''],
      [`${facade}/theme/colors.css`, '/* Override NtumUI brand colors here. */\n'],
      [`${facade}/theme/tokens.css`, '/* Override NtumUI semantic tokens here. */\n'],
    ])
      if (!tree.exists(path)) tree.create(path, content);
    context.logger.info(`Initialized NtumUI for ${name}`);
    return tree;
  };
}

module.exports = { ngAdd };
