import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { cp, mkdtemp, readFile, readdir, realpath, rm } from 'node:fs/promises';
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
  await run(['install', '--no-save', '--no-audit', '--no-fund', archive], temporaryRoot);
  const componentList = await run(['exec', '--', 'ntum-ui', 'list'], temporaryRoot);
  if (componentList.trim() !== 'button') {
    throw new Error(`The installed CLI did not read its packaged registry: ${componentList}`);
  }

  const installedPackage = await realpath(join(temporaryRoot, 'node_modules', 'ntum-ui'));
  if (!installedPackage.startsWith(`${temporaryRoot}${sep}`)) {
    throw new Error('The consumer resolved ntum-ui outside its independent installation');
  }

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
  process.stdout.write(
    'External Angular consumer built and rendered the packed, locally themed component.\n',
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
