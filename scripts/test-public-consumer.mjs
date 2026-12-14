import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { cp, mkdtemp, readFile, rm, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import process from 'node:process';
import { chromium } from '@playwright/test';

const version = process.argv[2];
if (!version || !/^\d+\.\d+\.\d+$/.test(version))
  throw new Error('Pass a published semantic version: npm run test:public-consumer -- 1.0.0');
const npmCli = process.env['npm_execpath'];
if (!npmCli) throw new Error('Run this check through npm run test:public-consumer');
const root = resolve(import.meta.dirname, '..');
const consumer = await mkdtemp(join(tmpdir(), 'ntum-ui-public-'));
let browser;
let server;

function run(args) {
  return new Promise((resolveCommand, rejectCommand) => {
    const child = spawn(process.execPath, [npmCli, ...args], {
      cwd: consumer,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    let errors = '';
    child.stdout.on('data', (chunk) => (output += chunk));
    child.stderr.on('data', (chunk) => (errors += chunk));
    child.on('error', rejectCommand);
    child.on('close', (code) =>
      code === 0
        ? resolveCommand(output)
        : rejectCommand(new Error(`npm ${args[0]} failed (${code}):\n${output}\n${errors}`)),
    );
  });
}

try {
  await cp(join(root, 'tests', 'integration', 'consumer'), consumer, { recursive: true });
  const stylesPath = join(consumer, 'src', 'styles.css');
  await writeFile(stylesPath, '/* Initialized by ng add. */\n');
  await unlink(join(consumer, '.postcssrc.json'));
  await run(['install', '--no-audit', '--no-fund', '--prefer-online']);
  await run([
    'exec',
    '--',
    'ng',
    'add',
    `ntum-ui@${version}`,
    '--skip-confirmation',
    '--project',
    'consumer',
  ]);
  const lock = JSON.parse(await readFile(join(consumer, 'package-lock.json'), 'utf8'));
  const installed = lock.packages?.['node_modules/ntum-ui'];
  if (
    installed?.version !== version ||
    !installed.resolved?.startsWith('https://registry.npmjs.org/ntum-ui/-/')
  ) {
    throw new Error(`Consumer did not install ntum-ui@${version} from the public registry`);
  }
  await run(['exec', '--', 'ntum-ui', 'doctor', '--project', 'consumer']);
  await run(['run', 'build']);

  const outputRoot = join(consumer, 'dist', 'consumer', 'browser');
  server = createServer(async (request, response) => {
    const name = request.url === '/' ? 'index.html' : basename(request.url ?? '');
    try {
      const body = await readFile(join(outputRoot, name));
      response.setHeader(
        'Content-Type',
        name.endsWith('.js') ? 'text/javascript' : name.endsWith('.css') ? 'text/css' : 'text/html',
      );
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolveServer) => server.listen(0, '127.0.0.1', resolveServer));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No consumer server address');
  browser = await chromium.launch({ channel: process.env['CI'] ? undefined : 'chrome' });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${address.port}/`);
  const button = page.locator('ntum-button button');
  await button.first().waitFor();
  await page.locator('ntum-button').first().locator('svg path').waitFor();
  await page.getByRole('button', { name: 'Add package item' }).locator('svg path').waitFor();
  const background = await button
    .first()
    .evaluate(
      (element) => element.ownerDocument.defaultView.getComputedStyle(element).backgroundColor,
    );
  if (background !== 'rgb(37, 99, 235)')
    throw new Error(`Published button theme failed: ${background}`);
  if (!(await page.getByRole('img', { name: 'Ada Lovelace' }).isVisible()))
    throw new Error('Published avatar did not render accessibly');
  process.stdout.write(`Public ntum-ui@${version} installed, initialized, built and rendered.\n`);
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((resolveServer) => server.close(resolveServer));
  await rm(consumer, { recursive: true, force: true });
}
