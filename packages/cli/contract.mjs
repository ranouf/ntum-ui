import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

function signature(source, exportName, typescript) {
  const ts = typescript;
  const file = ts.createSourceFile('component.ts', source, ts.ScriptTarget.Latest, true);
  if (file.parseDiagnostics.length)
    throw new Error('Component source has a TypeScript syntax error');
  const declaration = file.statements.find(
    (node) => ts.isClassDeclaration(node) && node.name?.text === exportName,
  );
  if (!declaration) throw new Error(`Missing public class ${exportName}`);
  if (!declaration.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword))
    throw new Error(`Class ${exportName} must be exported`);
  const component = ts
    .getDecorators(declaration)
    ?.find(
      (decorator) =>
        ts.isCallExpression(decorator.expression) &&
        decorator.expression.expression.getText(file) === 'Component',
    );
  const metadata = component?.expression.arguments[0];
  const selector =
    metadata && ts.isObjectLiteralExpression(metadata)
      ? metadata.properties
          .find(
            (property) =>
              ts.isPropertyAssignment(property) && property.name.getText(file) === 'selector',
          )
          ?.initializer.getText(file)
      : undefined;
  if (!selector) throw new Error(`Missing @Component selector on ${exportName}`);
  const members = new Map();
  for (const member of declaration.members) {
    for (const decorator of ts.getDecorators(member) ?? []) {
      if (!ts.isCallExpression(decorator.expression)) continue;
      const kind = decorator.expression.expression.getText(file);
      if (kind !== 'Input' && kind !== 'Output') continue;
      const name = member.name?.getText(file);
      if (!name) throw new Error(`Unnamed ${kind} on ${exportName}`);
      const type =
        member.type ??
        (ts.isSetAccessorDeclaration(member) ? member.parameters[0]?.type : undefined);
      const initializer = ts.isPropertyDeclaration(member) ? member.initializer : undefined;
      const inferred =
        initializer && ts.isNewExpression(initializer)
          ? `${initializer.expression.getText(file)}<${(initializer.typeArguments ?? []).map((argument) => argument.getText(file)).join(',')}>`
          : initializer
            ? initializer.kind === ts.SyntaxKind.TrueKeyword ||
              initializer.kind === ts.SyntaxKind.FalseKeyword
              ? 'boolean'
              : ts.SyntaxKind[initializer.kind]
            : '';
      members.set(
        `${kind}:${name}`,
        [
          decorator.expression.arguments
            .map((argument) => argument.getText(file).replace(/\s+/g, ''))
            .join(','),
          type?.getText(file).replace(/\s+/g, '') ?? inferred,
        ].join('|'),
      );
    }
  }
  return { selector, members };
}

export async function validateOverride(project, manifest, packageRoot, name) {
  const component = manifest.components[name];
  const official = await readFile(
    join(packageRoot, 'registry', 'components', name, component.entry),
    'utf8',
  );
  const local = await readFile(
    join(project.facadeDirectory, 'components', name, component.entry),
    'utf8',
  );
  const requireFromProject = createRequire(join(project.root, 'package.json'));
  const ts = requireFromProject('typescript');
  const expected = signature(official, component.componentExport, ts);
  const actual = signature(local, component.componentExport, ts);
  if (expected.selector !== actual.selector)
    throw new Error(`${name}: selector changed from ${expected.selector} to ${actual.selector}`);
  for (const [key, value] of expected.members) {
    if (actual.members.get(key) !== value)
      throw new Error(`${name}: public ${key.replace(':', ' ')} contract changed`);
  }
}
