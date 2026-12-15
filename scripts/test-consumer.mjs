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
import { chromium, expect } from '@playwright/test';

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

async function makeBareConsumer(root) {
  await cp(fixtureRoot, root, { recursive: true });
  const fixturePackagePath = join(root, 'package.json');
  const barePackage = JSON.parse(await readFile(fixturePackagePath, 'utf8'));
  for (const name of ['tailwindcss', '@tailwindcss/postcss', 'postcss']) {
    delete barePackage.devDependencies[name];
  }
  await writeFile(fixturePackagePath, JSON.stringify(barePackage));
  await unlink(join(root, '.postcssrc.json'));
  await writeFile(join(root, 'src', 'styles.css'), '/* Consumer styles */\n');
  const tsconfigPath = join(root, 'tsconfig.app.json');
  await writeFile(
    tsconfigPath,
    `// Keep this application comment.\n${await readFile(tsconfigPath, 'utf8')}`,
  );
}

try {
  await makeBareConsumer(temporaryRoot);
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
  const packedRegistry = JSON.parse(
    await readFile(join(packageRoot, 'registry', 'manifest.json'), 'utf8'),
  );
  const expectedComponents = Object.keys(packedRegistry.components).sort().join('\n');
  if (componentList.trim() !== expectedComponents) {
    throw new Error(`The installed CLI did not read its packaged registry: ${componentList}`);
  }
  if ('data-grid' in packedRegistry.components || componentList.split('\n').includes('data-grid')) {
    throw new Error('Removed data-grid is still exposed by the packaged CLI');
  }

  const installedPackage = await realpath(join(temporaryRoot, 'node_modules', 'ntum-ui'));
  if (!installedPackage.startsWith(`${temporaryRoot}${sep}`)) {
    throw new Error('The consumer resolved ntum-ui outside its independent installation');
  }
  const consumerPackage = JSON.parse(await readFile(join(temporaryRoot, 'package.json'), 'utf8'));
  if (!consumerPackage.dependencies?.['ntum-ui'])
    throw new Error('ng add did not save the package dependency');
  if (!consumerPackage.devDependencies?.['@tailwindcss/postcss']) {
    throw new Error('ng add did not install Tailwind 4');
  }
  const postcss = JSON.parse(await readFile(join(temporaryRoot, '.postcssrc.json'), 'utf8'));
  if (!postcss.plugins?.['@tailwindcss/postcss'])
    throw new Error('ng add did not configure PostCSS');
  if (
    !(await readFile(join(temporaryRoot, 'tsconfig.app.json'), 'utf8')).startsWith(
      '// Keep this application comment.',
    )
  ) {
    throw new Error('ng add removed a TypeScript configuration comment');
  }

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
  try {
    await readFile(join(temporaryRoot, 'another', 'src', 'app', 'ntum-ui', 'ntum-ui.json'));
    throw new Error('Failed init left a partial NtumUI configuration');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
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
  await button.first().waitFor();
  await page.locator('ntum-button').first().locator('svg').waitFor();
  const iconOnlyButton = page.getByRole('button', { name: 'Add package item' });
  await iconOnlyButton.locator('svg').waitFor();
  if (
    !(await iconOnlyButton.evaluate((element) =>
      element.classList.contains('ntum-button--icon-only'),
    ))
  )
    throw new Error('Packed icon-only button did not use the shared button style');
  const appearance = await button.first().evaluate((element) => {
    const style = element.ownerDocument.defaultView.getComputedStyle(element);
    return { background: style.backgroundColor, userSelect: style.userSelect };
  });
  if (appearance.background !== 'rgb(124, 58, 237)' || appearance.userSelect !== 'none') {
    throw new Error(
      `The packed component did not use the local theme and Tailwind: ${JSON.stringify(appearance)}`,
    );
  }
  const groupedActions = page.getByRole('group', { name: 'Grouped consumer actions' });
  if (!(await groupedActions.isVisible()))
    throw new Error('Packaged button group is not accessible');
  if (
    !(await groupedActions.evaluate((element) =>
      element.classList.contains('ntum-button-group--vertical'),
    ))
  )
    throw new Error('Packaged button group lost its vertical orientation');
  if (
    !(await groupedActions
      .getByRole('button', { name: 'Group share' })
      .evaluate((element) => element.classList.contains('ntum-button--outline')))
  )
    throw new Error('Packaged button group lost the button variant');
  await groupedActions.getByRole('button', { name: 'Group save' }).click();
  await expect(page.locator('#grouped-clicks')).toHaveText('Grouped clicks: 1');
  const backLink = page.getByRole('link', { name: 'Back to consumer reports' });
  await expect(backLink.locator('ntum-icon svg')).toBeVisible();
  await backLink.click();
  await expect(page.getByText('Consumer link path: /consumer-reports')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Consumer inbox' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(page.getByRole('button', { name: 'Refresh consumer links' })).toHaveClass(
    /ntum-button--ghost/,
  );
  await page.getByRole('button', { name: 'Refresh consumer links' }).click();
  await expect(page.getByText('Consumer link actions: 1')).toBeVisible();
  const badge = page.locator('ntum-badge span.ntum-badge').filter({ hasText: 'Ready' });
  await badge.waitFor();
  const officialBadgeColor = await badge.evaluate(
    (element) => element.ownerDocument.defaultView.getComputedStyle(element).backgroundColor,
  );
  if (officialBadgeColor !== 'rgb(21, 128, 61)')
    throw new Error(`Packaged badge theme failed: ${officialBadgeColor}`);
  if (
    !(await page.locator('ntum-badge [data-variant="info"] svg').first().isVisible()) ||
    !(await page.locator('ntum-badge [data-variant="tag"]').first().isVisible())
  )
    throw new Error('Packaged badge lost reference variants or Lucide icon');
  await page.getByRole('button', { name: 'Remove All Staff' }).click();
  await expect(page.locator('#consumer-badge-state')).toHaveText('Badge visible: false');
  if (!(await page.getByRole('button', { name: 'Remove Priority' }).locator('svg').isVisible()))
    throw new Error('Packaged chip did not render a Lucide remove icon');
  await page.getByRole('button', { name: 'Remove Priority' }).click();
  await expect(page.locator('#consumer-chip-state')).toHaveText('Chip visible: false');
  if (!(await page.getByRole('img', { name: 'Ada Lovelace' }).isVisible()))
    throw new Error('Packaged avatar is not accessible');
  await expect(page.locator('ntum-title h3[data-variant="card"]')).toHaveText(
    'Consumer card title',
  );
  if (
    !(await page
      .getByRole('img', { name: 'Consumer alerts' })
      .locator('svg path')
      .first()
      .isVisible())
  )
    throw new Error('Packaged Lucide icon is not visible');
  for (const variant of ['neutral', 'inverse', 'modal-header']) {
    if (!(await page.locator(`ntum-icon [data-variant="${variant}"] svg path`).first().isVisible()))
      throw new Error(`Packaged icon variant ${variant} did not render`);
  }
  if ((await page.locator('ntum-field-value dl dd').textContent()).trim() !== '42')
    throw new Error('Packaged field value lost its labelled form');
  if (
    (await page.getByRole('link', { name: 'ada@example.com' }).getAttribute('href')) !==
    'mailto:ada@example.com'
  )
    throw new Error('Packaged field value did not render a mailto link');
  if (
    !(await page.locator('ntum-field-value [data-variant="phone"]').textContent()).includes(
      '514 555-0199',
    )
  )
    throw new Error('Packaged field value did not format the phone number');
  if (
    !(await page.locator('ntum-field-value [data-variant="date"]').textContent()).includes(
      '06/15/2026',
    )
  )
    throw new Error('Packaged field value did not format the date');
  if (!(await page.locator('ntum-metric-card').first().textContent()).includes('+12%'))
    throw new Error('Packaged metric card did not render the comparison');
  await expect(page.locator('ntum-metric-card').nth(1)).toContainText('Needs follow-up');
  await expect(page.locator('ntum-metric-card').nth(1).locator('ntum-icon svg')).toBeVisible();
  await expect(page.locator('ntum-metric-card').nth(2).locator('section')).toHaveAttribute(
    'data-variant',
    'inline',
  );
  await page
    .locator('ntum-theme-toggle')
    .first()
    .getByRole('button', { name: 'Switch to dark theme' })
    .click();
  const themeSwitch = page.locator('ntum-theme-toggle').nth(1);
  await expect(themeSwitch.locator('.ntum-theme-track--dark ntum-icon svg')).toBeVisible();
  await themeSwitch.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.getByRole('combobox', { name: 'Language' }).selectOption('fr');
  await page.getByText('fr', { exact: true }).waitFor();
  const languageGroup = page.getByRole('group', { name: 'Language' });
  await expect(languageGroup.getByRole('button', { name: 'Français' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await languageGroup.getByRole('button', { name: 'English' }).click();
  await expect(page.locator('#consumer-language')).toHaveText('en');
  if (
    !(await page
      .locator('ntum-section')
      .getByRole('region', { name: 'Consumer section' })
      .isVisible())
  )
    throw new Error('Packaged section did not expose its named region');
  const plainSection = page.locator('ntum-section').getByRole('region', {
    name: 'Consumer messages',
  });
  await expect(plainSection).toHaveAttribute('data-variant', 'plain');
  await expect(plainSection.locator('ntum-icon svg')).toBeVisible();
  await expect(plainSection.getByRole('button', { name: 'See all' })).toHaveClass(
    /ntum-button--outline/,
  );
  if (
    (await page
      .getByRole('navigation', { name: 'Consumer navigation' })
      .getByRole('link', { name: 'Home' })
      .getAttribute('aria-current')) !== 'page'
  )
    throw new Error('Packaged sidebar did not mark the current page');
  const sidebarGroup = page
    .getByRole('navigation', { name: 'Consumer navigation' })
    .getByRole('button', { name: 'Monitoring' });
  await expect(sidebarGroup).toHaveAttribute('aria-expanded', 'false');
  await sidebarGroup.click();
  await expect(sidebarGroup).toHaveAttribute('aria-expanded', 'true');
  await expect(
    page.getByRole('navigation', { name: 'Consumer navigation' }).getByRole('link', {
      name: 'Reports',
    }),
  ).toBeVisible();
  const consumerToolbar = page.getByRole('toolbar', { name: 'Consumer actions' });
  await consumerToolbar.getByRole('button', { name: 'Save item' }).focus();
  await consumerToolbar.getByRole('button', { name: 'Save item' }).press('ArrowRight');
  if (
    !(await consumerToolbar
      .getByRole('button', { name: 'Share item' })
      .evaluate((element) => element.ownerDocument.activeElement === element))
  )
    throw new Error('Packaged toolbar did not move focus with ArrowRight');
  const consumerCalendar = page.locator('ntum-calendar');
  await consumerCalendar.locator('[data-date="2026-12-16"]').click();
  await consumerCalendar.locator('[data-date="2026-12-16"][aria-pressed="true"]').waitFor();
  const consumerRange = page.locator('ntum-date-range');
  await consumerRange.getByRole('button', { name: 'Last 7 days' }).click();
  if (
    (await consumerRange.locator('.ntum-date-range-picker-trigger').textContent()).includes(
      'Choose dates',
    )
  )
    throw new Error('Packaged date range preset did not set a range');
  if (!(await page.locator('ntum-chart').textContent()).includes('Boreal'))
    throw new Error('Packaged chart did not expose its values');
  if (!(await page.getByRole('status').filter({ hasText: 'External consumer ready' }).isVisible()))
    throw new Error('Packaged alert did not render its message');
  const reviewAlert = page.locator('ntum-alert').filter({ hasText: 'Review needed' });
  if (!(await reviewAlert.locator('svg').first().isVisible()))
    throw new Error('Packaged alert did not render its Lucide icon');
  await reviewAlert.getByRole('button', { name: 'Dismiss alert' }).click();
  await reviewAlert.getByRole('status').waitFor({ state: 'detached' });
  const upload = page.getByRole('progressbar', { name: 'Consumer upload' });
  if ((await upload.getAttribute('aria-valuenow')) !== '65')
    throw new Error('Packaged progress bar did not announce its value');
  const readProgress = page.getByRole('progressbar', { name: 'Messages read' });
  if ((await readProgress.getAttribute('aria-valuemax')) !== '120')
    throw new Error('Packaged progress bar did not announce its reference maximum');
  if (
    !(await page.locator('ntum-progress-bar').filter({ has: readProgress }).textContent()).includes(
      '69%',
    )
  )
    throw new Error('Packaged progress bar did not render its reference percentage');
  if (!(await page.getByRole('status', { name: 'Loading external data' }).isVisible()))
    throw new Error('Packaged spinner did not announce loading');
  const legacyTooltip = page.locator('ntum-tooltip').filter({ hasText: 'More info' });
  const consumerTooltip = legacyTooltip.locator('.ntum-tooltip-trigger');
  await consumerTooltip.focus();
  await legacyTooltip.locator('[role="tooltip"]').waitFor({ state: 'visible' });
  await consumerTooltip.press('Escape');
  await legacyTooltip.locator('[role="tooltip"]').waitFor({ state: 'hidden' });
  const warningTooltip = page
    .locator('ntum-tooltip')
    .filter({ hasText: 'Manager approval required.' });
  const warningTrigger = page.getByRole('button', { name: 'Review tooltip' });
  await warningTrigger.focus();
  await warningTooltip.locator('[role="tooltip"]').waitFor({ state: 'visible' });
  await warningTrigger.press('Escape');
  await warningTooltip.locator('[role="tooltip"]').waitFor({ state: 'hidden' });
  const loadingRegion = page.locator('ntum-loading-overlay .ntum-loading-region');
  if (
    !(await loadingRegion.locator('ntum-spinner > .ntum-spinner[aria-hidden="true"]').isVisible())
  )
    throw new Error('Packaged loading overlay did not reuse the decorative spinner');
  if (
    (await loadingRegion.getAttribute('aria-busy')) !== 'true' ||
    (await loadingRegion.locator('.ntum-loading-content').getAttribute('inert')) !== ''
  )
    throw new Error('Packaged loading overlay did not block pending content');
  if (!(await page.locator('ntum-toast').getByRole('status').isVisible()))
    throw new Error('Packaged toast did not announce its message');
  const toastDismiss = page
    .locator('ntum-toast')
    .getByRole('button', { name: 'Dismiss Consumer notice' });
  if (
    !(await toastDismiss.locator('svg').isVisible()) ||
    !(await toastDismiss.getAttribute('class')).includes('ntum-button--outline')
  )
    throw new Error('Packaged toast did not use the shared Lucide Button');
  await toastDismiss.click();
  await page.locator('ntum-toast').getByRole('status').waitFor({ state: 'hidden' });
  const consumerPopoverTrigger = page.getByRole('button', { name: 'Consumer details' });
  if (
    (await consumerPopoverTrigger.getAttribute('aria-haspopup')) !== 'dialog' ||
    !(await consumerPopoverTrigger.locator('svg').isVisible())
  )
    throw new Error('Packaged popover trigger did not use the accessible icon Button');
  await consumerPopoverTrigger.click();
  const consumerPopover = page.getByRole('dialog', { name: 'Consumer details' });
  await consumerPopover.waitFor({ state: 'visible' });
  await consumerPopover.press('Escape');
  await consumerPopover.waitFor({ state: 'hidden' });
  const consumerDialogTrigger = page.getByRole('button', { name: 'Open consumer dialog' });
  await consumerDialogTrigger.click();
  const consumerDialog = page.getByRole('dialog', { name: 'Consumer dialog' });
  await consumerDialog.waitFor({ state: 'visible' });
  if (
    !(await consumerDialog
      .getByRole('button', { name: 'Close Consumer dialog' })
      .locator('svg')
      .isVisible()) ||
    !(
      await consumerDialog
        .getByRole('button', { name: 'Close Consumer dialog' })
        .getAttribute('class')
    ).includes('ntum-button--outline')
  )
    throw new Error('Packaged dialog close action did not use the shared Lucide Button');
  await consumerDialog.getByRole('button', { name: 'Close Consumer dialog' }).click();
  await consumerDialog.waitFor({ state: 'hidden' });
  const consumerConfirmationTrigger = page.getByRole('button', {
    name: 'Open consumer confirmation',
  });
  await consumerConfirmationTrigger.click();
  const consumerConfirmation = page.getByRole('dialog', { name: 'Delete consumer item?' });
  await consumerConfirmation.waitFor({ state: 'visible' });
  if (
    !(await consumerConfirmation.locator('.ntum-confirmation-heading svg').isVisible()) ||
    !(await consumerConfirmation.getByText('Permanent action').isVisible()) ||
    !(await consumerConfirmation.getByText('Affected item').isVisible()) ||
    !(
      await consumerConfirmation.getByRole('button', { name: 'Cancel' }).getAttribute('class')
    ).includes('ntum-button--outline') ||
    !(
      await consumerConfirmation.getByRole('button', { name: 'Delete' }).getAttribute('class')
    ).includes('ntum-button--danger')
  )
    throw new Error('Packaged confirmation did not render the reference controls and content');
  await consumerConfirmation.getByRole('button', { name: 'Delete' }).click();
  await consumerConfirmation.waitFor({ state: 'hidden' });
  await page.getByText('confirmed', { exact: true }).waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Open consumer drawer' }).click();
  const consumerDrawer = page.getByRole('dialog', { name: 'Consumer drawer' });
  await consumerDrawer.waitFor({ state: 'visible' });
  if (
    !(await consumerDrawer
      .getByRole('button', { name: 'Close Consumer drawer' })
      .locator('svg')
      .isVisible()) ||
    !(
      await consumerDrawer
        .getByRole('button', { name: 'Close Consumer drawer' })
        .getAttribute('class')
    ).includes('ntum-button--outline')
  )
    throw new Error('Packaged drawer close action did not use the shared Lucide Button');
  await consumerDrawer.getByRole('button', { name: 'Close Consumer drawer' }).click();
  await consumerDrawer.waitFor({ state: 'hidden' });
  const projectPages = page.getByRole('navigation', { name: 'Project pages' });
  await expect(projectPages.getByRole('button', { name: 'Page 1', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await projectPages.getByRole('button', { name: 'Next' }).click();
  await expect(projectPages.getByRole('button', { name: 'Page 2', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await projectPages.getByLabel('Per page').selectOption('25');
  await expect(projectPages.getByRole('button', { name: 'Page 1', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  if (!(await page.getByRole('region', { name: 'No archived projects' }).isVisible()))
    throw new Error('Packaged empty state is not accessible');
  if (!(await page.getByRole('status', { name: 'Loading report' }).isVisible()))
    throw new Error('Packaged skeleton did not expose loading status');
  const consumerTable = page.getByRole('table', { name: 'Consumer projects' });
  if (!(await consumerTable.getByRole('rowheader', { name: 'Atlas' }).isVisible()))
    throw new Error('Packaged table did not render semantic row headings');
  const interactiveTable = page.getByRole('table', { name: 'Consumer interactive table' });
  await interactiveTable.getByRole('button', { name: /tasks/i }).click();
  await interactiveTable.locator('th[aria-sort="ascending"]').waitFor();
  await interactiveTable.getByRole('checkbox', { name: 'Select Atlas' }).check();
  await interactiveTable.getByText('Details for Atlas').waitFor();
  await interactiveTable.getByRole('button', { name: 'Open row' }).first().click();
  await page.waitForFunction(
    () =>
      globalThis.document.querySelector('#consumer-table-state')?.textContent?.includes('atlas'),
    null,
    { timeout: 5000 },
  );
  const tableState = await page.locator('#consumer-table-state').textContent();
  if (!tableState?.replace(/\s+/g, ' ').trim().includes('1 selected, tasks:asc, atlas')) {
    throw new Error(
      `Packaged table did not preserve selection, sorting and projected actions: ${tableState}`,
    );
  }
  const consumerFilters = page.getByRole('search', { name: 'Consumer filters' });
  if (
    !(await consumerFilters
      .locator('.ntum-filter-bar-actions')
      .getByRole('button', { name: 'Export filters' })
      .isVisible())
  )
    throw new Error('Packaged filter bar did not project its actions');
  if (
    (await consumerFilters.getByRole('textbox', { name: 'Filter query' }).inputValue()) !== 'Atlas'
  )
    throw new Error('Packaged filter bar did not project its filter control');
  await consumerFilters.getByRole('button', { name: 'Clear filters' }).click();
  await page.waitForFunction(
    () => globalThis.document.querySelector('#consumer-filter-query')?.value === '',
  );
  const activeFilters = page.getByRole('region', { name: 'Active filters' });
  if ((await activeFilters.locator('ntum-badge [data-variant="tag"]').count()) !== 1)
    throw new Error('Packaged active filters did not reuse tag badges');
  await activeFilters.getByRole('button', { name: 'Remove Region filter' }).click();
  await activeFilters.getByText('No active filters').waitFor();
  const formFilters = page.getByRole('region', { name: 'Consumer form filters' });
  await page.getByText('Form active filters: 3').waitFor();
  await formFilters.getByText('2026-10-01 – 2026-10-31').waitFor();
  await formFilters.getByRole('button', { name: 'Remove Region filter' }).first().click();
  await formFilters.getByText(/Region:\s*South/).waitFor();
  await formFilters.getByRole('button', { name: 'Clear all filters' }).click();
  await page.getByText('Form active filters: 0').waitFor();
  const consumerTabs = page.getByRole('tablist', { name: 'Consumer sections' });
  await consumerTabs.getByRole('tab', { name: 'Activity' }).click();
  await page.getByRole('tabpanel', { name: 'Activity' }).getByText('Consumer activity').waitFor();
  const projectedTabs = page.getByRole('tablist', { name: 'Consumer status sections' });
  await projectedTabs.getByRole('tab', { name: /Open/ }).click();
  await page.getByRole('tabpanel', { name: /Open/ }).getByText('Open consumer items').waitFor();
  const consumerAccordion = page.locator('ntum-accordion');
  await consumerAccordion.locator('summary').filter({ hasText: 'Summary' }).click();
  await consumerAccordion.getByText('Consumer summary').waitFor();
  const projectedAccordion = page.locator('ntum-accordion').nth(1);
  await projectedAccordion.locator('summary').click();
  await expect(projectedAccordion.locator('details')).toHaveAttribute('open', '');
  await projectedAccordion.getByText('Export from the installed package.').waitFor();
  const consumerBreadcrumb = page.getByRole('navigation', { name: 'Breadcrumb', exact: true });
  if (
    (await consumerBreadcrumb.getByRole('link', { name: 'Projects' }).getAttribute('href')) !==
    '/projects'
  )
    throw new Error('Packaged breadcrumb did not preserve native ancestor links');
  const routeBreadcrumb = page.getByRole('navigation', { name: 'Consumer route breadcrumb' });
  if (
    (await routeBreadcrumb.getByRole('link', { name: 'Projects' }).getAttribute('href')) !==
      '/projects' ||
    !(await routeBreadcrumb.locator('[aria-current="page"] svg').isVisible())
  )
    throw new Error('Packaged breadcrumb did not derive route links and current icon');
  await routeBreadcrumb.getByRole('link', { name: 'Projects' }).click();
  await page.getByText('Route selected: /projects').waitFor();
  const consumerStepper = page.getByRole('navigation', { name: 'Consumer progress' });
  if (
    !(
      await consumerStepper.getByRole('button', { name: 'Go to Details' }).getAttribute('class')
    ).includes('ntum-button--outline')
  )
    throw new Error('Packaged stepper did not reuse the shared Button');
  await consumerStepper.getByRole('button', { name: 'Go to Details' }).click();
  await consumerStepper.locator('[aria-current="step"]').getByText('Details').waitFor();
  await page.getByRole('button', { name: 'Consumer actions' }).click();
  await page
    .getByRole('menu', { name: 'Consumer actions' })
    .getByRole('menuitem', { name: 'Edit project' })
    .click();
  await page.getByText('Last menu action: edit').waitFor();
  const tableMenuTrigger = page.getByRole('button', { name: 'Consumer table actions' });
  if (
    !(await tableMenuTrigger.locator('svg').isVisible()) ||
    !(await tableMenuTrigger.getAttribute('class')).includes('ntum-button--icon-only') ||
    !(await tableMenuTrigger.getAttribute('class')).includes('ntum-button--ghost')
  )
    throw new Error('Packaged table-action menu did not use the shared icon Button');
  await tableMenuTrigger.click();
  const tableMenuItem = page
    .getByRole('menu', { name: 'Consumer table actions' })
    .getByRole('menuitem', { name: 'View row' });
  if (!(await tableMenuItem.getAttribute('class')).includes('ntum-button--menu'))
    throw new Error('Packaged menu item did not use the shared Button variant');
  await tableMenuItem.click();
  await page.getByText('Last menu action: view').waitFor();
  const projectedMenuTrigger = page.getByRole('button', { name: 'Consumer more actions' });
  await projectedMenuTrigger.click();
  const projectedMenu = page.getByRole('menu', { name: 'Consumer more actions' });
  await expect(projectedMenu.getByText('Consumer profile')).toBeVisible();
  await expect(projectedMenu.getByRole('separator')).toHaveCount(1);
  await projectedMenu.getByRole('menuitem', { name: 'Consumer sharing' }).press('ArrowRight');
  await page
    .getByRole('menu', { name: 'Consumer sharing' })
    .getByRole('menuitem', { name: 'Copy consumer link' })
    .click();
  await page.getByText('Last menu action: copy').waitFor();
  await page.getByRole('button', { name: 'Consumer region choice' }).click();
  await page
    .getByRole('listbox', { name: 'Consumer region choice' })
    .getByRole('option', { name: 'South' })
    .click();
  await page.getByRole('button', { name: 'Consumer region choice' }).getByText('South').waitFor();
  const teamDropdown = page.locator('ntum-dropdown').filter({
    has: page.getByRole('button', { name: 'Consumer teams' }),
  });
  await teamDropdown.getByRole('button', { name: 'Consumer teams' }).click();
  await teamDropdown.getByRole('option', { name: 'South team' }).click();
  await page.getByText('Selected consumer team: 2').waitFor();
  const input = page.getByRole('textbox', { name: 'Name', exact: true });
  if ((await input.inputValue()) !== 'Ada')
    throw new Error('Packaged input did not receive the typed form value');
  const officialInputBorder = await input.evaluate(
    (element) => element.ownerDocument.defaultView.getComputedStyle(element).borderColor,
  );
  if (officialInputBorder !== 'rgb(203, 213, 225)')
    throw new Error(`Packaged input theme failed: ${officialInputBorder}`);
  const textarea = page.getByRole('textbox', { name: 'Notes', exact: true });
  if ((await textarea.inputValue()) !== 'Consumer notes')
    throw new Error('Packaged textarea did not receive the typed form value');
  const richNotes = page.getByRole('textbox', { name: 'Rich notes' });
  if (!(await richNotes.textContent()).includes('Consumer rich notes'))
    throw new Error('Packaged rich textarea did not receive its form value');
  await richNotes.fill('Updated rich notes');
  await page.getByText('Rich value: <p>Updated rich notes</p>').waitFor();
  const checkbox = page.getByRole('checkbox', { name: 'Accept terms' });
  if (await checkbox.isChecked())
    throw new Error('Packaged checkbox did not receive the typed form value');
  await checkbox.check();
  if (!(await checkbox.isChecked()))
    throw new Error('Packaged checkbox did not respond to native interaction');
  const partialCheckbox = page.getByRole('checkbox', { name: 'Some teams selected' });
  if (!(await partialCheckbox.evaluate((input) => input.indeterminate)))
    throw new Error('Packaged checkbox did not expose its partial state');
  await partialCheckbox.check();
  if (await partialCheckbox.evaluate((input) => input.indeterminate))
    throw new Error('Packaged checkbox did not clear its partial state');
  if (!(await page.getByRole('checkbox', { name: 'Select all teams' }).isVisible()))
    throw new Error('Packaged icon-only checkbox lost its accessible name');
  const checkboxGroup = page.getByRole('group', { name: 'Consumer teams' });
  if (!(await checkboxGroup.getByRole('checkbox', { name: 'North team' }).isChecked()))
    throw new Error('Packaged checkbox group did not receive its typed form value');
  await checkboxGroup.getByRole('checkbox', { name: 'South team' }).check();
  await page.getByText('Selected teams: 1, 2').waitFor();
  const controlSwitch = page.getByRole('switch', { name: 'Notifications' });
  await controlSwitch.check();
  if (!(await controlSwitch.isChecked()))
    throw new Error('Packaged switch did not respond to native interaction');
  const settingSwitch = page.getByRole('switch', { name: 'Dark mode preference' });
  if ((await settingSwitch.getAttribute('name')) !== 'darkMode')
    throw new Error('Packaged switch did not expose its native name');
  if ((await settingSwitch.locator('..').getAttribute('data-variant')) !== 'setting')
    throw new Error('Packaged switch did not render its setting variant');
  await settingSwitch.check();
  if (!(await settingSwitch.isChecked()))
    throw new Error('Packaged setting switch did not update its boolean form');
  if (!(await page.getByRole('textbox', { name: 'Project code' }).isVisible()))
    throw new Error('Packaged field did not label its projected control');
  if (!(await page.getByRole('alert').filter({ hasText: 'Enter a project code' }).isVisible()))
    throw new Error('Packaged form error message did not render');
  if (!(await page.getByRole('textbox', { name: 'Notification email' }).isVisible()))
    throw new Error('Packaged field did not derive the projected control ID');
  const notificationField = page.locator('ntum-field').filter({ hasText: 'Notification email' });
  if (!(await notificationField.locator('label').textContent()).includes('*'))
    throw new Error('Packaged field did not derive required validation');
  if (!(await notificationField.getByText('Optional action').isVisible()))
    throw new Error('Packaged field did not project its label action');
  const fieldSetting = page.locator('ntum-field').filter({ hasText: 'Field dark mode' });
  if ((await fieldSetting.locator('.ntum-field').getAttribute('data-variant')) !== 'setting')
    throw new Error('Packaged field did not render its setting variant');
  await fieldSetting.getByRole('switch', { name: 'Field dark mode' }).check();
  if (!(await fieldSetting.getByRole('switch', { name: 'Field dark mode' }).isChecked()))
    throw new Error('Packaged field setting switch did not update');
  if (
    !(await page
      .getByRole('alert')
      .filter({ hasText: 'Please enter a valid company email address.' })
      .isVisible())
  )
    throw new Error('Packaged projected form error message did not render');
  const select = page.getByRole('combobox', { name: 'Region' });
  if ((await select.inputValue()) !== 'north')
    throw new Error('Packaged select did not receive the typed form value');
  await select.selectOption('south');
  if ((await select.inputValue()) !== 'south')
    throw new Error('Packaged select did not respond to native selection');
  const deliveryGroup = page.getByRole('group', { name: 'Delivery method' });
  if (!(await deliveryGroup.getByRole('radio', { name: 'Pickup' }).isChecked()))
    throw new Error('Packaged radio group did not receive the typed form value');
  await deliveryGroup.getByRole('radio', { name: 'Mail' }).check();
  if (!(await deliveryGroup.getByRole('radio', { name: 'Mail' }).isChecked()))
    throw new Error('Packaged radio group did not respond to native interaction');
  const priorityGroup = page.getByRole('group', { name: 'Consumer priority' });
  if (!(await priorityGroup.getByRole('radio', { name: 'Normal' }).isChecked()))
    throw new Error('Packaged projected radio did not receive its typed form value');
  await priorityGroup.getByRole('radio', { name: 'Urgent' }).check();
  await page.getByText('Selected priority: 2').waitFor();
  const quantity = page.getByRole('spinbutton', { name: 'Quantity' });
  if ((await quantity.inputValue()) !== '2.5')
    throw new Error('Packaged number input did not receive the typed form value');
  await quantity.fill('4.5');
  if ((await quantity.inputValue()) !== '4.5')
    throw new Error('Packaged number input did not respond to native input');
  const hours = page.getByRole('textbox', { name: 'Hours' });
  if ((await hours.inputValue()) !== '8')
    throw new Error('Packaged integer input did not receive the typed form value');
  await hours.fill('a1-2.3');
  if ((await hours.inputValue()) !== '123')
    throw new Error('Packaged integer input did not sanitize pasted text');
  const decimalQuantity = page.getByRole('textbox', { name: 'Decimal quantity' });
  await decimalQuantity.fill('12,345x');
  if ((await decimalQuantity.inputValue()) !== '12,34')
    throw new Error('Packaged decimal input did not sanitize pasted text');
  const completion = page.getByRole('spinbutton', { name: /Completion \(%\)/ });
  if ((await completion.inputValue()) !== '42.5')
    throw new Error('Packaged percent input did not receive the typed form value');
  await completion.fill('62.5');
  if ((await completion.inputValue()) !== '62.5')
    throw new Error('Packaged percent input did not respond to native input');
  const completionRate = page.getByRole('textbox', { name: /Completion rate/ });
  await completionRate.fill('42,345x');
  if ((await completionRate.inputValue()) !== '42.34')
    throw new Error('Packaged decimal percent input did not normalize and limit the value');
  const budget = page.getByRole('spinbutton', { name: /Budget \(CAD\)/ });
  if ((await budget.inputValue()) !== '125.75')
    throw new Error('Packaged money input did not receive the typed form value');
  await budget.fill('150.25');
  if ((await budget.inputValue()) !== '150.25')
    throw new Error('Packaged money input did not respond to native input');
  const hourlyRate = page.getByRole('textbox', { name: /Hourly rate/ });
  if ((await hourlyRate.inputValue()) !== '16.60')
    throw new Error('Packaged formatted money input did not format its form value');
  await hourlyRate.fill('12,345x');
  if ((await hourlyRate.inputValue()) !== '12.34')
    throw new Error('Packaged formatted money input did not sanitize its value');
  await hourlyRate.fill('5');
  await hourlyRate.blur();
  if ((await hourlyRate.inputValue()) !== '5.00')
    throw new Error('Packaged formatted money input did not format on blur');
  const calculatedAmount = page.getByRole('textbox', { name: /Calculated amount/ });
  if ((await calculatedAmount.inputValue()) !== '12.30')
    throw new Error('Packaged money displayValue did not override the visible value');
  const codeName = page.getByRole('textbox', { name: 'Code name' });
  if ((await codeName.inputValue()) !== 'NTUM')
    throw new Error('Packaged text input did not receive the typed form value');
  await codeName.fill('CODE');
  if ((await codeName.inputValue()) !== 'CODE')
    throw new Error('Packaged text input did not respond to native input');
  const chatMessage = page.getByRole('textbox', { name: 'Chat message' });
  if ((await chatMessage.getAttribute('data-variant')) !== 'chat')
    throw new Error('Packaged text input did not expose its chat variant');
  await chatMessage.fill('  Hello team  ');
  await chatMessage.press('Tab');
  if ((await chatMessage.inputValue()) !== 'Hello team')
    throw new Error('Packaged text input did not trim its value on blur');
  const contactEmail = page.getByRole('textbox', { name: 'Contact email' });
  if ((await contactEmail.inputValue()) !== 'ada@example.com')
    throw new Error('Packaged email input did not receive the typed form value');
  if (!(await page.locator('ntum-email-input .ntum-email-input-icon').count()))
    throw new Error('Packaged email input did not render its mail icon');
  await contactEmail.fill('  grace@example.com  ');
  await contactEmail.press('Tab');
  if ((await contactEmail.inputValue()) !== 'grace@example.com')
    throw new Error('Packaged email input did not trim its native input');
  const password = page.getByLabel('Password', { exact: true });
  if ((await password.inputValue()) !== 'secret123')
    throw new Error('Packaged password input did not receive the typed form value');
  if (
    !(await page
      .locator('ntum-password-input')
      .first()
      .getByRole('button', { name: 'Show password' })
      .locator('svg')
      .count())
  )
    throw new Error('Packaged password visibility control did not render its icon');
  if (await page.locator('ntum-password-input').last().locator('button').count())
    throw new Error('Packaged static password field exposed a visibility control');
  await page.getByRole('button', { name: 'Show password' }).click();
  await page.waitForFunction(
    () => globalThis.document.querySelector('ntum-password-input input')?.type === 'text',
  );
  if ((await password.getAttribute('type')) !== 'text')
    throw new Error('Packaged password visibility control did not reveal the native input');
  const contactPhone = page.getByRole('textbox', { name: 'Contact phone' });
  if ((await contactPhone.inputValue()) !== '+14165550123')
    throw new Error('Packaged phone input did not receive the typed form value');
  await contactPhone.fill('+15145550123');
  if ((await contactPhone.inputValue()) !== '+15145550123')
    throw new Error('Packaged phone input did not respond to native input');
  const countryPhone = page.locator('ntum-phone-input').last();
  if ((await countryPhone.locator('input[type="tel"]').inputValue()) !== '123 456-789')
    throw new Error('Packaged country phone input did not receive its form value');
  await countryPhone.getByRole('button', { name: 'Country phone country code' }).click();
  await countryPhone.getByRole('option', { name: '+33' }).click();
  if ((await countryPhone.locator('input[type="tel"]').inputValue()) !== '1 23 45 67 89')
    throw new Error('Packaged country phone did not reformat on country selection');
  const searchQuery = page.getByRole('searchbox', { name: 'Search projects' });
  if ((await searchQuery.inputValue()) !== 'Angular')
    throw new Error('Packaged search input did not receive the typed form value');
  await searchQuery.fill('library');
  await page.getByText('Debounced search: library').waitFor();
  await page.getByRole('button', { name: 'Clear search' }).click();
  if ((await searchQuery.inputValue()) !== '')
    throw new Error('Packaged search input did not clear the native field');
  const framework = page.getByRole('combobox', { name: 'Framework' });
  if ((await framework.inputValue()) !== 'Angular')
    throw new Error('Packaged autocomplete did not receive the typed form value');
  await framework.fill('Re');
  await framework.press('Enter');
  if ((await framework.inputValue()) !== 'React')
    throw new Error('Packaged autocomplete did not select a suggestion');
  const recipient = page
    .locator('ntum-autocomplete')
    .filter({ has: page.getByRole('button', { name: 'Consumer recipient' }) });
  await recipient.getByRole('button', { name: 'Consumer recipient' }).click();
  await recipient.getByRole('option', { name: 'Grace' }).click();
  await page.getByText('Selected consumer recipient ID: 2').waitFor();
  await recipient.getByRole('button', { name: 'Consumer recipient' }).getByText('Grace').waitFor();
  const startDate = page.locator('ntum-date-picker input[type="date"]');
  if ((await startDate.inputValue()) !== '2026-12-14')
    throw new Error('Packaged date picker did not receive the typed form value');
  await startDate.fill('2026-12-20');
  if ((await startDate.inputValue()) !== '2026-12-20')
    throw new Error('Packaged date picker did not respond to native input');
  const datePicker = page.locator('ntum-date-picker');
  await datePicker.getByRole('button', { name: 'Open Start date calendar' }).click();
  await datePicker
    .getByRole('dialog', { name: 'Start date calendar' })
    .locator('[data-date="2026-12-21"]')
    .click();
  if ((await startDate.inputValue()) !== '2026-12-21')
    throw new Error('Packaged calendar panel did not update the typed date value');
  const startTime = page.locator('ntum-time-picker input[type="time"]');
  if ((await startTime.inputValue()) !== '09:30')
    throw new Error('Packaged time picker did not receive the typed form value');
  await startTime.fill('10:45');
  if ((await startTime.inputValue()) !== '10:45')
    throw new Error('Packaged time picker did not respond to native input');
  const timePicker = page.locator('ntum-time-picker');
  await timePicker.getByRole('button', { name: 'Choose Start time' }).click();
  const timePanel = timePicker.getByRole('dialog', { name: 'Start time choices' });
  await timePanel.getByRole('group', { name: 'Hours' }).getByRole('button', { name: '11' }).click();
  await timePanel
    .getByRole('group', { name: 'Minutes' })
    .getByRole('button', { name: '30' })
    .click();
  if ((await startTime.inputValue()) !== '11:30')
    throw new Error('Packaged time choices did not update the typed form value');
  const tripDates = page.locator('ntum-date-range-picker').last();
  const rangeTrigger = tripDates.locator('.ntum-date-range-picker-trigger');
  if (!(await rangeTrigger.textContent()).includes('Dec 14, 2026 – Dec 20, 2026'))
    throw new Error('Packaged date range picker did not receive the typed form value');
  await rangeTrigger.click();
  const firstMonth = tripDates.locator('ntum-calendar').first();
  await firstMonth.locator('[data-date="2026-12-15"]').click();
  await firstMonth.locator('[data-date="2026-12-22"]').click();
  await tripDates.getByRole('button', { name: 'Apply' }).click();
  try {
    await rangeTrigger.getByText('Dec 15, 2026 – Dec 22, 2026').waitFor({ timeout: 5000 });
  } catch {
    throw new Error(`Packaged date range picker displayed: ${await rangeTrigger.textContent()}`);
  }
  const attachments = page.getByLabel('Attachments');
  await attachments.setInputFiles({
    name: 'example.txt',
    mimeType: 'text/plain',
    buffer: globalThis.Buffer.from('hello'),
  });
  if (
    !(await page.getByRole('list', { name: 'Selected files' }).getByText('example.txt').isVisible())
  )
    throw new Error('Packaged file upload did not expose the selected file');
  await expect(page.getByRole('button', { name: 'Clear files' })).toHaveClass(
    /ntum-button--outline/,
  );
  await expect(page.getByRole('button', { name: 'Clear files' }).locator('svg')).toBeVisible();
  await page.getByRole('button', { name: 'Clear files' }).click();
  await page.getByRole('list', { name: 'Selected files' }).waitFor({ state: 'detached' });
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
  const customizedButton = await readFile(localButton, 'utf8');
  for (const [invalid, expectedError] of [
    [
      customizedButton.replace("selector: 'ntum-button'", "selector: 'broken-button'"),
      'selector changed',
    ],
    [
      customizedButton.replace('public loading = false', 'public busy = false'),
      'public Input loading contract changed',
    ],
    [
      customizedButton.replace('public size: NtumButtonSize', 'public size: string'),
      'public Input size contract changed',
    ],
    [
      customizedButton.replace('export class NtumButtonComponent', 'class NtumButtonComponent'),
      'must be exported',
    ],
  ]) {
    await writeFile(localButton, invalid);
    let rejected = false;
    try {
      await run(['exec', '--', 'ntum-ui', 'doctor', '--project', 'consumer'], temporaryRoot);
    } catch (error) {
      rejected = error.message.includes(expectedError);
    }
    if (!rejected)
      throw new Error(`Doctor accepted an incompatible local button: ${expectedError}`);
    if (expectedError === 'selector changed') {
      let syncRejected = false;
      try {
        await run(['exec', '--', 'ntum-ui', 'sync', '--project', 'consumer'], temporaryRoot);
      } catch (error) {
        syncRejected = error.message.includes(expectedError);
      }
      if (!syncRejected) throw new Error('Sync accepted an incompatible local button');
    }
  }
  await writeFile(localButton, customizedButton);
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
  await run(['exec', '--', 'ntum-ui', 'add', 'badge', '--project', 'consumer'], temporaryRoot);
  const localBadge = join(facade, 'components', 'badge', 'badge.component.ts');
  await writeFile(
    localBadge,
    (await readFile(localBadge, 'utf8')).replace(
      'background: var(--ntum-success);',
      'background: #f97316;',
    ),
  );
  if (
    !(await readFile(join(facade, 'index.ts'), 'utf8')).includes(
      './components/badge/badge.component',
    )
  ) {
    throw new Error('The facade did not switch the badge independently');
  }
  await run(['exec', '--', 'ntum-ui', 'add', 'input', '--project', 'consumer'], temporaryRoot);
  await run(['exec', '--', 'ntum-ui', 'add', 'table', '--project', 'consumer'], temporaryRoot);
  await run(
    ['exec', '--', 'ntum-ui', 'add', 'autocomplete', '--project', 'consumer'],
    temporaryRoot,
  );
  await run(['exec', '--', 'ntum-ui', 'add', 'dropdown', '--project', 'consumer'], temporaryRoot);
  const localDropdownFacade = await readFile(join(facade, 'index.ts'), 'utf8');
  if (!localDropdownFacade.includes('./components/dropdown/dropdown.component')) {
    throw new Error('The local dropdown override did not export its projected components');
  }
  const localAutocompleteFacade = await readFile(join(facade, 'index.ts'), 'utf8');
  if (!localAutocompleteFacade.includes('./components/autocomplete/autocomplete.component')) {
    throw new Error('The local autocomplete override did not export its projected components');
  }
  const localTableFacade = await readFile(join(facade, 'index.ts'), 'utf8');
  if (
    !localTableFacade.includes('./components/table/table.component') ||
    !localTableFacade.includes('./components/table/table.directives')
  ) {
    throw new Error('The local table override did not export its matching template directives');
  }
  await run(
    ['exec', '--', 'ntum-ui', 'add', 'date-range-picker', '--project', 'consumer'],
    temporaryRoot,
  );
  await run(
    ['exec', '--', 'ntum-ui', 'add', 'date-picker', '--project', 'consumer'],
    temporaryRoot,
  );
  await run(
    ['exec', '--', 'ntum-ui', 'add', 'loading-overlay', '--project', 'consumer'],
    temporaryRoot,
  );
  await run(
    ['exec', '--', 'ntum-ui', 'add', 'phone-input', '--project', 'consumer'],
    temporaryRoot,
  );
  await run(['exec', '--', 'ntum-ui', 'add', 'tooltip', '--project', 'consumer'], temporaryRoot);
  const localTooltipFacade = await readFile(join(facade, 'index.ts'), 'utf8');
  if (
    !localTooltipFacade.includes('NtumTooltipTriggerDirective') ||
    !localTooltipFacade.includes('./components/tooltip/tooltip.component')
  )
    throw new Error('Local tooltip override did not export its trigger directive');
  const localLoadingOverlay = await readFile(
    join(facade, 'components', 'loading-overlay', 'loading-overlay.component.ts'),
    'utf8',
  );
  if (localLoadingOverlay.includes("from '../spinner/"))
    throw new Error('Local loading overlay has an unresolved spinner import');
  const localPhoneInput = await readFile(
    join(facade, 'components', 'phone-input', 'phone-input.component.ts'),
    'utf8',
  );
  if (localPhoneInput.includes("from '../dropdown/"))
    throw new Error('Local phone input has an unresolved dropdown import');
  const localDatePicker = await readFile(
    join(facade, 'components', 'date-picker', 'date-picker.component.ts'),
    'utf8',
  );
  if (localDatePicker.includes("from '../calendar/"))
    throw new Error('Local date picker has an unresolved calendar import');
  const localRangePicker = await readFile(
    join(facade, 'components', 'date-range-picker', 'date-range-picker.component.ts'),
    'utf8',
  );
  if (
    localRangePicker.includes("from '../button/") ||
    localRangePicker.includes("from '../calendar/")
  ) {
    throw new Error('Local date range picker has unresolved sibling component imports');
  }
  const localInput = join(facade, 'components', 'input', 'input.component.ts');
  await writeFile(
    localInput,
    (await readFile(localInput, 'utf8')).replace(
      'border: 1px solid var(--ntum-border);',
      'border: 1px solid #e11d48;',
    ),
  );
  if (
    !(await readFile(join(facade, 'index.ts'), 'utf8')).includes(
      './components/input/input.component',
    )
  )
    throw new Error('The facade did not switch the input independently');
  const nextPackageRoot = join(temporaryRoot, 'next-package');
  await cp(packageRoot, nextPackageRoot, { recursive: true });
  const nextPackagePath = join(nextPackageRoot, 'package.json');
  const nextPackage = JSON.parse(await readFile(nextPackagePath, 'utf8'));
  const nextVersionParts = nextPackage.version.split('.');
  nextVersionParts[2] = String(Number(nextVersionParts[2]) + 1);
  const nextVersion = nextVersionParts.join('.');
  nextPackage.version = nextVersion;
  await writeFile(nextPackagePath, JSON.stringify(nextPackage));
  const nextManifestPath = join(nextPackageRoot, 'registry', 'manifest.json');
  const nextManifest = JSON.parse(await readFile(nextManifestPath, 'utf8'));
  nextManifest.version = nextVersion;
  await writeFile(nextManifestPath, JSON.stringify(nextManifest));
  const nextPack = JSON.parse(
    await run(
      ['pack', nextPackageRoot, '--pack-destination', temporaryRoot, '--json'],
      workspaceRoot,
    ),
  );
  const nextArchive = join(temporaryRoot, nextPack[0].filename);
  await run(
    ['exec', '--', 'ntum-ui', 'update', nextArchive, '--project', 'consumer'],
    temporaryRoot,
  );
  const updatedConfig = JSON.parse(await readFile(join(facade, 'ntum-ui.json'), 'utf8'));
  if (updatedConfig.version !== nextVersion)
    throw new Error('Update did not synchronize the version');
  if (!(await readFile(localButton, 'utf8')).includes('#dc2626')) {
    throw new Error('Update changed a local override');
  }
  if (!(await readFile(localBadge, 'utf8')).includes('#f97316'))
    throw new Error('Update changed the badge override');
  if (!(await readFile(localInput, 'utf8')).includes('#e11d48'))
    throw new Error('Update changed the input override');
  await run(['exec', '--', 'ntum-ui', 'doctor', '--project', 'consumer'], temporaryRoot);
  await run(['run', 'build'], temporaryRoot);
  await page.reload();
  const localColor = await button
    .first()
    .evaluate(
      (element) => element.ownerDocument.defaultView.getComputedStyle(element).backgroundColor,
    );
  if (localColor !== 'rgb(220, 38, 38)')
    throw new Error(`Local override did not render: ${localColor}`);
  const localBadgeColor = await badge.evaluate(
    (element) => element.ownerDocument.defaultView.getComputedStyle(element).backgroundColor,
  );
  if (localBadgeColor !== 'rgb(249, 115, 22)')
    throw new Error(`Local badge override did not render: ${localBadgeColor}`);
  const localInputBorder = await input.evaluate(
    (element) => element.ownerDocument.defaultView.getComputedStyle(element).borderColor,
  );
  if (localInputBorder !== 'rgb(225, 29, 72)')
    throw new Error(`Local input override did not render: ${localInputBorder}`);

  await run(['exec', '--', 'ntum-ui', 'remove', 'input', '--project', 'consumer'], temporaryRoot);
  await run(
    ['exec', '--', 'ntum-ui', 'remove', 'date-range-picker', '--project', 'consumer'],
    temporaryRoot,
  );
  await run(['exec', '--', 'ntum-ui', 'remove', 'badge', '--project', 'consumer'], temporaryRoot);
  await run(['exec', '--', 'ntum-ui', 'remove', 'button', '--project', 'consumer'], temporaryRoot);
  const backups = await readdir(join(facade, 'backups'));
  if (
    backups.length !== 4 ||
    !backups.some((name) => name.startsWith('date-range-picker-')) ||
    !(
      await readFile(
        join(
          facade,
          'backups',
          backups.find((name) => name.startsWith('button-')),
          'button.component.ts',
        ),
        'utf8',
      )
    ).includes('#dc2626')
  ) {
    throw new Error('Remove did not preserve the modified local component');
  }
  if (
    !(
      await readFile(
        join(
          facade,
          'backups',
          backups.find((name) => name.startsWith('badge-')),
          'badge.component.ts',
        ),
        'utf8',
      )
    ).includes('#f97316')
  )
    throw new Error('Remove did not preserve the badge override');
  if (
    !(
      await readFile(
        join(
          facade,
          'backups',
          backups.find((name) => name.startsWith('input-')),
          'input.component.ts',
        ),
        'utf8',
      )
    ).includes('#e11d48')
  )
    throw new Error('Remove did not preserve the input override');
  await run(['run', 'build'], temporaryRoot);
  await page.reload();
  const restoredColor = await button
    .first()
    .evaluate(
      (element) => element.ownerDocument.defaultView.getComputedStyle(element).backgroundColor,
    );
  if (restoredColor !== 'rgb(124, 58, 237)')
    throw new Error(`Official component was not restored: ${restoredColor}`);
  const restoredBadgeColor = await badge.evaluate(
    (element) => element.ownerDocument.defaultView.getComputedStyle(element).backgroundColor,
  );
  if (restoredBadgeColor !== 'rgb(21, 128, 61)')
    throw new Error(`Official badge was not restored: ${restoredBadgeColor}`);
  const restoredInputBorder = await input.evaluate(
    (element) => element.ownerDocument.defaultView.getComputedStyle(element).borderColor,
  );
  if (restoredInputBorder !== officialInputBorder)
    throw new Error(`Official input was not restored: ${restoredInputBorder}`);

  const directRoot = join(temporaryRoot, 'direct-init');
  await makeBareConsumer(directRoot);
  await run(['install', '--no-audit', '--no-fund'], directRoot);
  await run(['install', '--save', '--no-audit', '--no-fund', archive], directRoot);
  await run(['exec', '--', 'ntum-ui', 'init'], directRoot);
  const directPackage = JSON.parse(await readFile(join(directRoot, 'package.json'), 'utf8'));
  if (!directPackage.devDependencies?.['@tailwindcss/postcss']) {
    throw new Error('Direct init did not install Tailwind 4');
  }
  for (const name of Object.keys(packedRegistry.components)) {
    await run(['exec', '--', 'ntum-ui', 'add', name], directRoot);
  }
  const localStatus = await run(['exec', '--', 'ntum-ui', 'status'], directRoot);
  if (localStatus.trim().split('\n').length !== Object.keys(packedRegistry.components).length) {
    throw new Error('The direct consumer did not activate every packaged source template');
  }
  await run(['run', 'build'], directRoot);
  const directOutput = join(directRoot, 'dist', 'consumer', 'browser');
  const directStyles = (await readdir(directOutput)).find((name) => /^styles.*\.css$/.test(name));
  if (
    !directStyles ||
    !(await readFile(join(directOutput, directStyles), 'utf8')).includes('.select-none')
  ) {
    throw new Error('Direct init did not configure Tailwind source detection');
  }
  process.stdout.write(
    'External Angular consumer verified ng add, direct init, update, local override, backup, restoration, and Tailwind.\n',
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
