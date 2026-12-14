import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  realpath,
  rm,
  unlink,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join, resolve, sep } from 'node:path';
import process from 'node:process';
import { chromium } from '@playwright/test';

const workspaceRoot = resolve(import.meta.dirname, '..');
const fixtureRoot = join(workspaceRoot, 'tests', 'integration', 'consumer');
const packageRoot = join(workspaceRoot, 'dist', 'ntum-ui');
const temporaryRoot = await mkdtemp(join(tmpdir(), 'ntum-ui-consumer-'));
const npmCli = process.env['npm_execpath'];
if (!npmCli) throw new Error('Run this check through npm run test:consumer');
let browser;
let server;

function run(args, cwd) {
  return new Promise((resolveCommand, rejectCommand) => {
    const child = spawn(process.execPath, [npmCli, ...args], {
      cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    let errors = '';
    child.stdout.on('data', (chunk) => (output += chunk));
    child.stderr.on('data', (chunk) => (errors += chunk));
    child.on('error', rejectCommand);
    child.on('close', (code) => {
      if (code === 0) resolveCommand(output);
      else rejectCommand(new Error(`npm ${args[0]} failed (${code}):\n${output}\n${errors}`));
    });
  });
}

try {
  await cp(fixtureRoot, temporaryRoot, { recursive: true });
  const packResult = JSON.parse(
    await run(['pack', packageRoot, '--pack-destination', temporaryRoot, '--json'], workspaceRoot),
  );
  const archive = join(temporaryRoot, packResult[0].filename);
  await run(['install', '--no-audit', '--no-fund'], temporaryRoot);
  await run(
    ['exec', '--', 'ng', 'add', archive, '--skip-confirmation', '--project', 'consumer'],
    temporaryRoot,
  );
  const componentList = await run(['exec', '--', 'ntum-ui', 'list'], temporaryRoot);
  if (componentList.trim() !== 'button') {
    throw new Error(`The installed CLI did not read its packaged registry: ${componentList}`);
  }

  const installedPackage = await realpath(join(temporaryRoot, 'node_modules', 'ntum-ui'));
  if (!installedPackage.startsWith(`${temporaryRoot}${sep}`)) {
    throw new Error('The consumer resolved ntum-ui outside its independent installation');
  }
  const consumerPackage = JSON.parse(await readFile(join(temporaryRoot, 'package.json'), 'utf8'));
  if (!consumerPackage.dependencies?.['ntum-ui'])
    throw new Error('ng add did not save the package dependency');

  const angularPath = join(temporaryRoot, 'angular.json');
  const angular = JSON.parse(await readFile(angularPath, 'utf8'));
  angular.projects.another = {
    ...angular.projects.consumer,
    root: 'another',
    sourceRoot: 'another/src',
    architect: {
      build: {
        ...angular.projects.consumer.architect.build,
        options: { tsConfig: 'another/tsconfig.app.json', styles: ['another/src/styles.css'] },
      },
    },
  };
  await writeFile(angularPath, JSON.stringify(angular));
  let ambiguous = false;
  try {
    await run(['exec', '--', 'ntum-ui', 'init'], temporaryRoot);
  } catch (error) {
    ambiguous = error.message.includes('Use --project');
  }
  if (!ambiguous) throw new Error('Multi-application initialization did not require --project');
  let missingConfig = false;
  try {
    await run(['exec', '--', 'ntum-ui', 'init', '--project', 'another'], temporaryRoot);
  } catch (error) {
    missingConfig = error.message.includes('ENOENT');
  }
  if (!missingConfig) throw new Error('Missing application files did not stop initialization');
  await run(
    ['exec', '--', 'ng', 'generate', 'ntum-ui:ng-add', '--project', 'consumer'],
    temporaryRoot,
  );
  const facade = join(temporaryRoot, 'src', 'app', 'ntum-ui');
  const initialFacade = await readFile(join(facade, 'index.ts'), 'utf8');
  await run(['exec', '--', 'ntum-ui', 'init', '--project', 'consumer'], temporaryRoot);
  if ((await readFile(join(facade, 'index.ts'), 'utf8')) !== initialFacade) {
    throw new Error('Repeated initialization changed the facade');
  }
  await run(['exec', '--', 'ntum-ui', 'sync', '--project', 'consumer'], temporaryRoot);
  await run(['exec', '--', 'ntum-ui', 'doctor', '--project', 'consumer'], temporaryRoot);
  const initialStatus = await run(
    ['exec', '--', 'ntum-ui', 'status', '--project', 'consumer'],
    temporaryRoot,
  );
  if (!initialStatus.includes('official package')) throw new Error('Initial status is incorrect');
  const colorsPath = join(facade, 'theme', 'colors.css');
  await writeFile(
    colorsPath,
    ':root { --ntum-primary: #7c3aed; --ntum-primary-foreground: #fff; }\n',
  );

  await run(['run', 'build'], temporaryRoot);
  const outputRoot = join(temporaryRoot, 'dist', 'consumer', 'browser');
  const stylesName = (await readdir(outputRoot)).find((name) => /^styles.*\.css$/.test(name));
  if (!stylesName) throw new Error('The consumer build did not emit styles');
  const styles = await readFile(join(outputRoot, stylesName), 'utf8');
  if (!styles.includes('.select-none')) {
    throw new Error('Tailwind did not detect the utility class in the packaged component');
  }

  server = createServer(async (request, response) => {
    const name = request.url === '/' ? 'index.html' : basename(request.url ?? '');
    try {
      const content = await readFile(join(outputRoot, name));
      response.setHeader(
        'Content-Type',
        name.endsWith('.js') ? 'text/javascript' : name.endsWith('.css') ? 'text/css' : 'text/html',
      );
      response.end(content);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolveServer) => server.listen(0, '127.0.0.1', resolveServer));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No test server address');

  browser = await chromium.launch({ channel: process.env['CI'] ? undefined : 'chrome' });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${address.port}/`);
  const button = page.locator('ntum-button button');
  await button.waitFor();
  const appearance = await button.evaluate((element) => {
    const style = element.ownerDocument.defaultView.getComputedStyle(element);
    return { background: style.backgroundColor, userSelect: style.userSelect };
  });
  if (appearance.background !== 'rgb(124, 58, 237)' || appearance.userSelect !== 'none') {
    throw new Error(
      `The packed component did not use the local theme and Tailwind: ${JSON.stringify(appearance)}`,
    );
  }
  const occupied = join(facade, 'components', 'button', 'button.component.ts');
  await mkdir(join(facade, 'components', 'button'), { recursive: true });
  await writeFile(occupied, '// Existing consumer content.\n');
  let protectedExisting = false;
  try {
    await run(['exec', '--', 'ntum-ui', 'add', 'button', '--project', 'consumer'], temporaryRoot);
  } catch (error) {
    protectedExisting = error.message.includes('Refusing to overwrite');
  }
  if (
    !protectedExisting ||
    !(await readFile(occupied, 'utf8')).includes('Existing consumer content')
  ) {
    throw new Error('Add did not protect existing consumer source');
  }
  await unlink(occupied);
  await run(['exec', '--', 'ntum-ui', 'add', 'button', '--project', 'consumer'], temporaryRoot);
  const localButton = join(facade, 'components', 'button', 'button.component.ts');
  const originalButton = await readFile(localButton, 'utf8');
  await writeFile(
    localButton,
    originalButton.replace('background: var(--ntum-primary);', 'background: #dc2626;'),
  );
  if (
    !(await readFile(join(facade, 'index.ts'), 'utf8')).includes(
      './components/button/button.component',
    )
  ) {
    throw new Error('The facade did not switch to the local component');
  }
  const changes = await run(
    ['exec', '--', 'ntum-ui', 'diff', 'button', '--project', 'consumer'],
    temporaryRoot,
  );
  if (!changes.includes('+      background: #dc2626;'))
    throw new Error('Diff did not report the local modification');
  await run(['exec', '--', 'ntum-ui', 'update', archive, '--project', 'consumer'], temporaryRoot);
  if (!(await readFile(localButton, 'utf8')).includes('#dc2626')) {
    throw new Error('Update changed a local override');
  }
  await run(['exec', '--', 'ntum-ui', 'doctor', '--project', 'consumer'], temporaryRoot);
  await run(['run', 'build'], temporaryRoot);
  await page.reload();
  const localColor = await button.evaluate(
    (element) => element.ownerDocument.defaultView.getComputedStyle(element).backgroundColor,
  );
  if (localColor !== 'rgb(220, 38, 38)')
    throw new Error(`Local override did not render: ${localColor}`);

  await run(['exec', '--', 'ntum-ui', 'remove', 'button', '--project', 'consumer'], temporaryRoot);
  const backups = await readdir(join(facade, 'backups'));
  if (
    backups.length !== 1 ||
    !(await readFile(join(facade, 'backups', backups[0], 'button.component.ts'), 'utf8')).includes(
      '#dc2626',
    )
  ) {
    throw new Error('Remove did not preserve the modified local component');
  }
  await run(['run', 'build'], temporaryRoot);
  await page.reload();
  const restoredColor = await button.evaluate(
    (element) => element.ownerDocument.defaultView.getComputedStyle(element).backgroundColor,
  );
  if (restoredColor !== 'rgb(124, 58, 237)')
    throw new Error(`Official component was not restored: ${restoredColor}`);
  process.stdout.write(
    'External Angular consumer verified ng add, init, update, local override, backup, restoration, and theme.\n',
  );
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((resolveServer) => server.close(resolveServer));
  const actualRoot = await realpath(temporaryRoot);
  const actualTmp = await realpath(tmpdir());
  if (
    actualRoot.startsWith(`${actualTmp}${sep}`) &&
    basename(actualRoot).startsWith('ntum-ui-consumer-')
  ) {
    await rm(actualRoot, { recursive: true, force: true });
  }
}
