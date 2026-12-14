import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import process from 'node:process';
import prettier from 'prettier';
import ts from 'typescript';

const workspace = process.cwd();
const registry = JSON.parse(
  await readFile(resolve(workspace, 'packages/registry/components.json'), 'utf8'),
);
const output = resolve(workspace, 'apps/docs/src/app/catalog.generated.ts');

const categories = [
  {
    id: 'visual',
    title: 'Visual',
    slugs: [
      'button',
      'icon-button',
      'button-group',
      'link',
      'badge',
      'chip',
      'avatar',
      'icon',
      'card',
      'separator',
      'title',
      'field-value',
    ],
  },
  {
    id: 'forms',
    title: 'Forms',
    slugs: [
      'input',
      'text-input',
      'textarea',
      'checkbox',
      'switch',
      'select',
      'radio-group',
      'number-input',
      'percent-input',
      'money-input',
      'email-input',
      'password-input',
      'phone-input',
      'search-input',
      'autocomplete',
      'date-picker',
      'time-picker',
      'date-range-picker',
      'file-upload',
      'field',
      'form-error-message',
    ],
  },
  {
    id: 'data',
    title: 'Data and navigation',
    slugs: [
      'table',
      'data-grid',
      'pagination',
      'filter-bar',
      'active-filters',
      'tabs',
      'accordion',
      'breadcrumb',
      'menu',
      'dropdown',
      'stepper',
      'empty-state',
      'skeleton',
    ],
  },
  {
    id: 'feedback',
    title: 'Overlays and feedback',
    slugs: [
      'dialog',
      'confirmation-dialog',
      'drawer',
      'popover',
      'tooltip',
      'toast',
      'alert',
      'progress-bar',
      'spinner',
      'loading-overlay',
    ],
  },
  {
    id: 'advanced',
    title: 'Advanced',
    slugs: [
      'calendar',
      'date-range',
      'chart',
      'metric-card',
      'language-switcher',
      'theme-toggle',
      'section',
      'sidebar',
      'toolbar',
    ],
  },
];

const assigned = categories.flatMap((category) => category.slugs);
const registered = Object.keys(registry.components);
if (
  new Set(assigned).size !== assigned.length ||
  assigned.length !== registered.length ||
  assigned.some((slug) => !registry.components[slug])
) {
  throw new Error('Documentation categories must cover every registered component exactly once');
}
const gallery = await readFile(resolve(workspace, 'apps/docs/src/app/app.html'), 'utf8');
const panels = Array.from(
  gallery.matchAll(/<section\b[^>]*\bclass="component-preview"[^>]*\baria-labelledby="([^"]+)"/gs),
  (match) => match[1],
);
if (
  panels.length !== assigned.length ||
  new Set(panels).size !== panels.length ||
  assigned.some((slug) => !panels.includes(`${slug}-title`))
) {
  throw new Error('Every registered component needs exactly one live gallery panel');
}

const configPath = resolve(workspace, 'packages/angular/tsconfig.lib.json');
const config = ts.readConfigFile(configPath, ts.sys.readFile);
if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'));
const parsed = ts.parseJsonConfigFileContent(
  config.config,
  ts.sys,
  resolve(workspace, 'packages/angular'),
);
const program = ts.createProgram(parsed.fileNames, parsed.options);
const checker = program.getTypeChecker();

function publicMembers(declaration, source, decoratorName) {
  return declaration.members.flatMap((member) => {
    if (!ts.isPropertyDeclaration(member) || !member.name) return [];
    const decorator = (ts.getDecorators(member) ?? []).find((item) =>
      ts.isCallExpression(item.expression)
        ? item.expression.expression.getText(source) === decoratorName
        : item.expression.getText(source) === decoratorName,
    );
    if (!decorator) return [];
    const name = member.name.getText(source);
    const type = checker.typeToString(
      checker.getTypeAtLocation(member),
      member,
      ts.TypeFormatFlags.NoTruncation,
    );
    const required = decorator.expression.getText(source).includes('required: true');
    return [{ name, type, required }];
  });
}

const catalog = categories.map((category) => ({
  id: category.id,
  title: category.title,
  components: category.slugs.map((slug) => {
    const entry = registry.components[slug];
    const sourcePath = resolve(workspace, entry.sourceDirectory, entry.entry);
    const source = program.getSourceFile(sourcePath);
    if (!source) throw new Error(`No TypeScript source for ${slug}`);
    const declaration = source.statements.find(
      (statement) =>
        ts.isClassDeclaration(statement) && statement.name?.text === entry.componentExport,
    );
    if (!declaration) throw new Error(`No public component class for ${slug}`);
    const selector = source.getFullText().match(/selector:\s*'([^']+)'/)?.[1];
    if (!selector) throw new Error(`No selector for ${slug}`);
    return {
      slug,
      title: slug.replace(
        /(^|-)([a-z])/g,
        (_, separator, letter) => `${separator ? ' ' : ''}${letter.toUpperCase()}`,
      ),
      selector,
      exportName: entry.componentExport,
      types: entry.stableTypeExports ?? [],
      inputs: publicMembers(declaration, source, 'Input'),
      outputs: publicMembers(declaration, source, 'Output'),
    };
  }),
}));

const generated = await prettier.format(
  `// Generated by scripts/generate-docs-catalog.mjs. Do not edit by hand.\nexport const componentCatalog = ${JSON.stringify(catalog)} as const;\n`,
  { ...(await prettier.resolveConfig(output)), parser: 'typescript' },
);
if (process.argv.includes('--check')) {
  const actual = await readFile(output, 'utf8').catch(() => '');
  if (actual.replaceAll('\r\n', '\n') !== generated.replaceAll('\r\n', '\n')) {
    throw new Error('Documentation catalog is stale. Run npm run docs:catalog');
  }
  process.stdout.write(`Documentation catalog verified: ${registered.length} components.\n`);
} else {
  await writeFile(output, generated);
  process.stdout.write(`Documentation catalog generated: ${registered.length} components.\n`);
}
