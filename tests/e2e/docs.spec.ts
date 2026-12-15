import { expect, test, type Locator } from '@playwright/test';

test('changes numbered pages and page size in the gallery', async ({ page }) => {
  await page.goto('/');
  const pagination = page.getByRole('navigation', { name: 'Gallery pages' });
  await expect(pagination.getByRole('button', { name: 'Page 1', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(pagination.locator('.ntum-pagination-ellipsis')).toHaveCount(1);
  await pagination.getByRole('button', { name: 'Page 2', exact: true }).click();
  await pagination.getByRole('button', { name: 'Page 3', exact: true }).click();
  await expect(pagination.getByRole('button', { name: 'Page 3', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await pagination.getByLabel('Per page').selectOption('25');
  await expect(pagination.getByRole('button', { name: 'Page 1', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await pagination.focus();
  await pagination.press('End');
  await expect(pagination.getByRole('button', { name: 'Page 10' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('uses projected table cells, sorting, selection, actions and keyboard ordering', async ({
  page,
}) => {
  await page.goto('/');
  const table = page.getByRole('table', { name: 'Interactive projects' });
  await expect(table.getByRole('columnheader', { name: /Project/ })).toBeVisible();
  await expect(table.getByText('Details for Atlas')).toBeVisible();
  await table.locator('tbody tr[draggable="true"]').first().press('Alt+ArrowDown');
  await expect(table.locator('tbody tr[draggable="true"]').first()).toContainText('Orbit');
  await table.getByRole('button', { name: /Tasks/ }).click();
  await expect(table.locator('th[aria-sort="ascending"]')).toContainText('Tasks');
  await table.getByRole('checkbox', { name: 'Select Atlas' }).check();
  await expect(page.getByText('Selected: 1')).toBeVisible();
  await table.getByRole('button', { name: 'Open' }).first().click();
  await expect(page.getByText('Opened: Atlas')).toBeVisible();
  await table.locator('thead th[draggable="true"]').first().press('Alt+ArrowRight');
  await expect(table.locator('thead th[draggable="true"]').first()).toContainText('Tasks');
  const tasksHeader = table.locator('thead th[draggable="true"]').first();
  const widthBefore = (await tasksHeader.boundingBox())!.width;
  await table.getByRole('separator', { name: 'Resize Tasks column' }).press('ArrowRight');
  await expect
    .poll(async () => (await tasksHeader.boundingBox())!.width)
    .toBeGreaterThan(widthBefore);
  await expect(page.getByRole('table', { name: 'Loading table example' })).toHaveAttribute(
    'aria-busy',
    'true',
  );
});

test('selects dates in the compact range picker', async ({ page }, testInfo) => {
  await page.goto('/');
  const picker = page.locator('ntum-date-range-picker').last();
  const trigger = picker.locator('.ntum-date-range-picker-trigger');
  await expect(trigger).toContainText('Dec 14, 2026');
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const panel = picker.locator('.ntum-date-range-picker-panel');
  await expect(panel).toBeVisible();
  const bounds = await panel.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  await panel.screenshot({ path: testInfo.outputPath('date-range-panel.png') });
  const calendar = picker.locator('ntum-calendar').first();
  await calendar.locator('[data-date="2026-12-15"]').click();
  await calendar.locator('[data-date="2026-12-20"]').click();
  await panel.getByRole('button', { name: 'Apply' }).click();
  await expect(trigger).toContainText('Dec 15, 2026 – Dec 20, 2026');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.click();
  await trigger.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await panel.getByRole('button', { name: 'Clear' }).click();
  await expect(trigger).toContainText('Choose dates');
});

test('selects an hour and minute in the gallery time picker', async ({ page }) => {
  await page.goto('/');
  const picker = page.locator('ntum-time-picker');
  const input = picker.locator('input[type="time"]');
  await expect(input).toHaveValue('09:30');
  const trigger = picker.getByRole('button', { name: 'Choose Start time' });
  await trigger.click();
  const panel = picker.getByRole('dialog', { name: 'Start time choices' });
  await expect(panel).toBeVisible();
  await expect(
    panel.getByRole('group', { name: 'Hours' }).getByRole('button', { name: '08' }),
  ).toBeDisabled();
  await panel.getByRole('group', { name: 'Hours' }).getByRole('button', { name: '14' }).click();
  await panel.getByRole('group', { name: 'Minutes' }).getByRole('button', { name: '30' }).click();
  await expect(input).toHaveValue('14:30');
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
});

function contrast(first: string, second: string): number {
  const luminance = (hex: string): number => {
    const channels = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
    const linear = channels.map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

async function expectPaletteContrast(root: Locator): Promise<void> {
  const colors = await root.evaluate((element) => {
    const styles = getComputedStyle(element);
    return [
      '--ntum-primary',
      '--ntum-primary-foreground',
      '--ntum-foreground',
      '--ntum-background',
    ].map((token) => styles.getPropertyValue(token).trim());
  });
  expect(contrast(colors[0], colors[1])).toBeGreaterThanOrEqual(4.5);
  expect(contrast(colors[2], colors[3])).toBeGreaterThanOrEqual(4.5);
}

test('previews built-in palettes in light and dark mode', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', 'favicon.svg');
  const icon = await page.request.get('/favicon.svg');
  expect(icon.ok()).toBe(true);
  expect(await icon.text()).toContain('aria-label="NtumUI"');
  const root = page.locator('html');
  for (const [name, palette] of [
    ['Navy Corporate', 'navy'],
    ['Forest Corporate', 'forest'],
    ['Plum Artistic', 'plum'],
    ['Terracotta Artistic', 'terracotta'],
    ['Candy Playful', 'candy'],
    ['Citrus Playful', 'citrus'],
  ] as const) {
    await page.getByRole('button', { name }).click();
    await expect(root).toHaveAttribute('data-palette', palette);
    await expect(page.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true');
    await expectPaletteContrast(root);
  }
  await expect(root).toHaveCSS('--ntum-primary', '#365314');
  await page.getByRole('button', { name: 'Dark mode' }).click();
  await expect(root).toHaveCSS('--ntum-primary', '#bef264');
  for (const name of [
    'Navy Corporate',
    'Forest Corporate',
    'Plum Artistic',
    'Terracotta Artistic',
    'Candy Playful',
    'Citrus Playful',
  ]) {
    await page.getByRole('button', { name }).click();
    await expectPaletteContrast(root);
  }
  await page.locator('#primary-color').fill('#ff0000');
  await expect(root).toHaveCSS('--ntum-primary', '#ff0000');
  await page.getByRole('button', { name: 'Reset color' }).click();
  await expect(root).toHaveCSS('--ntum-primary', '#bef264');
  await page.getByRole('button', { name: 'Classic Core' }).click();
  await expect(root).not.toHaveAttribute('data-palette');
  await expect(root).toHaveCSS('--ntum-primary', '#60a5fa');
});

test('searches the complete catalog and exposes generated API details', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const search = page.locator('#catalog-search');
  await expect(page.getByText('63 of 63 components')).toBeVisible();
  await search.fill('ntum-chart');
  await expect(page.getByText('1 of 63 components')).toBeVisible();
  await expect(
    page
      .getByRole('navigation', { name: 'Component catalog' })
      .getByRole('link', { name: 'Chart' }),
  ).toBeVisible();
  await expect(page.locator('[aria-labelledby="chart-title"]')).toBeVisible();
  await expect(page.locator('[aria-labelledby="button-title"]')).toBeHidden();
  await page
    .getByRole('navigation', { name: 'Component catalog' })
    .getByRole('link', { name: 'Chart' })
    .click();
  const api = page.getByRole('complementary', { name: 'Component API' });
  await expect(api.getByRole('heading', { name: 'Chart' })).toBeVisible();
  await expect(api.getByRole('rowheader', { name: 'points' })).toBeVisible();
  await api.getByRole('button', { name: 'Copy CLI command' }).click();
  await expect(api.getByRole('status')).toHaveText('Copied to clipboard');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('npx ntum-ui add chart');
  await search.fill('ntum-input');
  await page
    .getByRole('navigation', { name: 'Component catalog' })
    .getByRole('link', { name: 'Input' })
    .click();
  await expect(api.getByRole('heading', { name: 'Input', exact: true })).toBeVisible();
  await expect(api.getByRole('rowheader', { name: 'type' })).toHaveCount(0);
  await search.fill('no-such-component');
  await expect(page.getByText('0 of 63 components')).toBeVisible();
  await expect(page.getByText('No components match “no-such-component”.')).toBeVisible();
  await search.clear();
  await page.locator('#primary-color').fill('#ff0000');
  await expect(page.locator('html')).toHaveCSS('--ntum-primary', '#ff0000');
  await page.getByRole('button', { name: 'Reset color' }).click();
  await expect(page.locator('html')).not.toHaveAttribute('style', /--ntum-primary/);
  const comparison = page.getByRole('group', { name: 'Official and local Button comparison' });
  const official = comparison.getByRole('button', { name: 'Official save' });
  const local = comparison.getByRole('button', { name: 'Local save' });
  await expect(official).toBeVisible();
  await expect(local).toBeVisible();
  await expect(official.locator('svg')).toBeVisible();
  await expect(local.locator('svg')).toBeVisible();
  for (const button of [official, local]) {
    const gap = await button.evaluate((element) => getComputedStyle(element).gap);
    expect(gap).not.toBe('normal');
    expect(gap).not.toBe('0px');
  }
  const backgrounds = await Promise.all(
    [official, local].map((button) =>
      button.evaluate((element) => getComputedStyle(element).backgroundColor),
    ),
  );
  expect(backgrounds[0]).not.toBe(backgrounds[1]);
  await page.goto('/#calendar-title');
  await expect(api.getByRole('heading', { name: 'Calendar' })).toBeVisible();
});

test('documents working button variants', async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  await page.goto('/');
  await expect(page.locator('#button-title')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Primary' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Secondary' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Outline' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save with icon' }).locator('svg')).toBeVisible();
  const iconOnlyButton = page.getByRole('button', { name: 'Add one' });
  await expect(iconOnlyButton).toHaveClass(/ntum-button--icon-only/);
  await expect(iconOnlyButton).toHaveCSS('background-color', 'rgb(37, 99, 235)');
  await iconOnlyButton.click();
  await expect(page.getByText('Count: 1')).toBeVisible();
  await expect(page.locator('ntum-badge').filter({ hasText: 'Success' })).toBeVisible();
  await expect(page.locator('ntum-badge [data-variant="info"] svg').first()).toBeVisible();
  await expect(page.locator('ntum-badge [data-variant="tag"]').first()).toBeVisible();
  await page.getByRole('button', { name: 'Remove All Staff' }).click();
  await expect(page.getByRole('button', { name: 'Restore badge' })).toBeVisible();
  await page.getByRole('button', { name: 'Restore badge' }).click();
  await expect(page.getByRole('button', { name: 'Remove All Staff' })).toBeVisible();
  await expect(
    page.locator('ntum-card').getByRole('heading', { name: 'Project summary' }),
  ).toBeVisible();
  await expect(page.getByRole('group', { name: 'Document actions' })).toBeVisible();
  const stackedActions = page.getByRole('group', { name: 'Stacked actions' });
  await expect(stackedActions).toHaveClass(/ntum-button-group--vertical/);
  await expect(stackedActions.getByRole('button', { name: 'Preview' })).toHaveClass(
    /ntum-button--outline/,
  );
  await page.getByRole('button', { name: 'Remove Priority' }).click();
  await expect(page.getByRole('button', { name: 'Restore chip' })).toBeVisible();
  await page.getByRole('button', { name: 'Restore chip' }).click();
  await expect(page.getByRole('button', { name: 'Remove Priority' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Jump to Button' })).toHaveAttribute(
    'href',
    '#button-title',
  );
  const backLink = page.getByRole('link', { name: 'Back to reports' });
  await expect(backLink).toHaveAttribute('data-variant', 'navigation-back');
  await expect(backLink.locator('ntum-icon svg')).toBeVisible();
  await backLink.click();
  await expect(page.getByText('Last link path: /reports')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Inbox' })).toHaveAttribute('aria-current', 'page');
  const linkAction = page.getByRole('button', { name: 'Refresh links' });
  await expect(linkAction).toHaveClass(/ntum-button--ghost/);
  await linkAction.click();
  await expect(page.getByText('Link actions: 1')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Ada Lovelace' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Alerts' }).locator('svg path').first()).toBeVisible();
  for (const variant of ['neutral', 'inverse', 'modal-header']) {
    await expect(
      page.locator(`ntum-icon [data-variant="${variant}"] svg path`).first(),
    ).toBeVisible();
  }
  await expect(page.getByRole('img', { name: 'Featured' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Section title', level: 3 })).toBeVisible();
  await expect(page.locator('ntum-field-value dd')).toHaveText('42');
  await expect(page.getByRole('link', { name: 'ada@example.com' })).toHaveAttribute(
    'href',
    'mailto:ada@example.com',
  );
  await expect(page.locator('ntum-field-value [data-variant="phone"]')).toContainText(
    '514 555-0199',
  );
  await expect(page.locator('ntum-metric-card').first()).toContainText('+12% this week');
  await expect(page.locator('ntum-metric-card').nth(1).locator('ntum-icon svg')).toBeVisible();
  await expect(page.locator('ntum-metric-card').nth(1)).toContainText('Needs follow-up');
  await expect(page.locator('ntum-metric-card').nth(2).locator('section')).toHaveAttribute(
    'data-variant',
    'inline',
  );
  await expect(page.locator('ntum-title h3[data-variant="card"]')).toHaveText(
    'Projected card title',
  );
  await page
    .locator('ntum-theme-toggle')
    .first()
    .getByRole('button', { name: 'Switch to dark theme' })
    .click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const themeSwitch = page.locator('ntum-theme-toggle').nth(1);
  await expect(themeSwitch.locator('.ntum-theme-track--dark ntum-icon svg')).toBeVisible();
  await themeSwitch.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('combobox', { name: 'Language' }).selectOption('fr');
  await expect(page.getByText('Selected language: fr')).toBeVisible();
  const languageGroups = page.getByRole('group', { name: 'Language' });
  await expect(languageGroups).toHaveCount(2);
  await expect(languageGroups.first().getByRole('button', { name: 'Français' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(languageGroups.nth(1).getByRole('button').first()).toHaveText('FR');
  await languageGroups.first().getByRole('button', { name: 'English' }).click();
  await expect(page.getByText('Selected language: en')).toBeVisible();
  await expect(
    page.locator('ntum-section').getByRole('region', { name: 'Project summary' }),
  ).toContainText('Latest project activity');
  const plainSection = page.locator('ntum-section').getByRole('region', { name: 'Messages' });
  await expect(plainSection).toHaveAttribute('data-variant', 'plain');
  await expect(plainSection.locator('ntum-icon svg')).toBeVisible();
  await expect(plainSection.getByRole('button', { name: 'See all' })).toHaveClass(
    /ntum-button--outline/,
  );
  await expect(
    page
      .getByRole('navigation', { name: 'Gallery navigation' })
      .getByRole('link', { name: 'Overview' }),
  ).toHaveAttribute('aria-current', 'page');
  const sidebar = page.getByRole('navigation', { name: 'Gallery navigation' });
  const monitoring = sidebar.getByRole('button', { name: 'Monitoring' });
  await expect(monitoring).toHaveClass(/ntum-button--ghost/);
  await expect(monitoring).toHaveAttribute('aria-expanded', 'false');
  await monitoring.click();
  await expect(monitoring).toHaveAttribute('aria-expanded', 'true');
  await expect(sidebar.getByRole('link', { name: 'Activity' })).toBeVisible();
  const toolbar = page.getByRole('toolbar', { name: 'Gallery actions' });
  await expect(toolbar.getByRole('button', { name: 'Save view' })).toHaveClass(/ntum-button/);
  await toolbar.getByRole('button', { name: 'Save view' }).focus();
  await toolbar.getByRole('button', { name: 'Save view' }).press('ArrowRight');
  await expect(toolbar.getByRole('button', { name: 'Share view' })).toBeFocused();
  const calendar = page.locator('ntum-calendar');
  await calendar.locator('[data-date="2026-12-14"]').focus();
  await calendar.locator('[data-date="2026-12-14"]').press('ArrowRight');
  await expect(calendar.locator('[data-date="2026-12-15"]')).toBeFocused();
  await calendar.locator('[data-date="2026-12-16"]').click();
  await expect(page.getByText('Selected date: 2026-12-16')).toBeVisible();
  const dateRange = page.locator('ntum-date-range');
  await dateRange.getByRole('button', { name: 'Last 7 days' }).click();
  await expect(dateRange.locator('.ntum-date-range-picker-trigger')).not.toContainText(
    'Choose dates',
  );
  await expect(page.locator('ntum-chart')).toContainText('Atlas');
  await expect(page.locator('ntum-chart')).toContainText('42');
  const galleryPages = page.getByRole('navigation', { name: 'Gallery pages' });
  await expect(galleryPages.getByRole('button', { name: 'Page 1', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await galleryPages.getByRole('button', { name: 'Next' }).click();
  await expect(galleryPages.getByRole('button', { name: 'Page 2', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(page.getByRole('region', { name: 'No projects' })).toContainText(
    'Create one to get started',
  );
  await expect(page.getByRole('status', { name: 'Loading project' })).toBeVisible();
  await expect(
    page.locator('ntum-alert').filter({ hasText: 'Changes saved' }).getByRole('status'),
  ).toContainText('Changes saved');
  const reviewAlert = page.locator('ntum-alert').filter({ hasText: 'Review needed' });
  await expect(reviewAlert.locator('svg').first()).toBeVisible();
  await reviewAlert.getByRole('button', { name: 'Dismiss alert' }).click();
  await expect(reviewAlert.getByRole('status')).toHaveCount(0);
  await expect(page.getByRole('progressbar', { name: 'Upload progress' })).toHaveAttribute(
    'aria-valuenow',
    '65',
  );
  const messageProgress = page.getByRole('progressbar', { name: 'Messages read' });
  await expect(messageProgress).toHaveAttribute('aria-valuemax', '120');
  await expect(messageProgress.locator('.ntum-progress-fill')).toHaveCSS('width', /.+/);
  await expect(page.locator('ntum-progress-bar').filter({ has: messageProgress })).toContainText(
    '69%',
  );
  await expect(page.getByRole('status', { name: 'Loading gallery' })).toBeVisible();
  const legacyTooltip = page.locator('ntum-tooltip').filter({ hasText: 'More information' });
  const tooltipTrigger = legacyTooltip.locator('.ntum-tooltip-trigger');
  await tooltipTrigger.focus();
  await expect(legacyTooltip.getByRole('tooltip')).toBeVisible();
  await tooltipTrigger.press('Escape');
  await expect(legacyTooltip.locator('[role="tooltip"]')).toBeHidden();
  const warningTooltip = page
    .locator('ntum-tooltip')
    .filter({ hasText: 'Manager approval required.' });
  const warningTrigger = page.getByRole('button', { name: 'Review details' });
  expect(await warningTrigger.getAttribute('aria-describedby')).toBe(
    await warningTooltip.locator('[role="tooltip"]').getAttribute('id'),
  );
  await warningTrigger.focus();
  await expect(warningTooltip.getByRole('tooltip')).toBeVisible();
  await expect(warningTooltip.getByRole('tooltip')).toHaveClass(/ntum-tooltip--warning/);
  await expect(warningTooltip.getByRole('tooltip')).toHaveCSS('position', 'fixed');
  await expect
    .poll(() =>
      warningTooltip
        .getByRole('tooltip')
        .evaluate((element) => Number.parseFloat((element as HTMLElement).style.top)),
    )
    .toBeGreaterThan(0);
  const tooltipBounds = await warningTooltip.getByRole('tooltip').evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return {
      left: bounds.left,
      right: bounds.right,
      top: bounds.top,
      bottom: bounds.bottom,
      width: window.innerWidth,
      height: window.innerHeight,
    };
  });
  expect(tooltipBounds.left).toBeGreaterThanOrEqual(0);
  expect(tooltipBounds.right).toBeLessThanOrEqual(tooltipBounds.width + 1);
  expect(tooltipBounds.top).toBeGreaterThanOrEqual(0);
  expect(tooltipBounds.bottom).toBeLessThanOrEqual(tooltipBounds.height + 1);
  await warningTrigger.press('Escape');
  await expect(warningTooltip.locator('[role="tooltip"]')).toBeHidden();
  const loadingRegion = page.locator('ntum-loading-overlay .ntum-loading-region');
  await expect(loadingRegion).toHaveAttribute('aria-busy', 'true');
  await expect(loadingRegion.locator('.ntum-loading-content')).toHaveAttribute('inert', '');
  await expect(
    loadingRegion.locator('ntum-spinner > .ntum-spinner[aria-hidden="true"]'),
  ).toHaveCount(1);
  await expect(loadingRegion.getByRole('status')).toHaveCount(1);
  await expect(page.locator('ntum-toast').getByRole('status')).toContainText('Profile updated');
  const toastDismiss = page
    .locator('ntum-toast')
    .getByRole('button', { name: 'Dismiss Profile updated' });
  await expect(toastDismiss).toHaveClass(/ntum-button--outline/);
  await expect(toastDismiss.locator('svg')).toBeVisible();
  await toastDismiss.click();
  await expect(page.locator('ntum-toast').getByRole('status')).toHaveCount(0);
  const popoverTrigger = page.getByRole('button', { name: 'Project details' });
  await expect(popoverTrigger).toHaveClass(/ntum-button--outline/);
  await expect(popoverTrigger.locator('svg')).toBeVisible();
  await expect(popoverTrigger).toHaveAttribute('aria-haspopup', 'dialog');
  await expect(popoverTrigger).toHaveAttribute('aria-expanded', 'false');
  await popoverTrigger.click();
  await expect(popoverTrigger).toHaveAttribute('aria-expanded', 'true');
  const popover = page.getByRole('dialog', { name: 'Project details' });
  await expect(popover).toBeVisible();
  await popover.press('Escape');
  await expect(popover).toBeHidden();
  await expect(popoverTrigger).toBeFocused();
  const dialogTrigger = page.getByRole('button', { name: 'Open gallery dialog' });
  await expect(dialogTrigger).toHaveCSS('background-color', 'rgb(37, 99, 235)');
  await dialogTrigger.click();
  const dialog = page.getByRole('dialog', { name: 'Gallery dialog' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Close Gallery dialog' })).toHaveClass(
    /ntum-button--outline/,
  );
  await expect(
    dialog.getByRole('button', { name: 'Close Gallery dialog' }).locator('svg'),
  ).toBeVisible();
  await dialog.getByRole('button', { name: 'Close Gallery dialog' }).click();
  await expect(dialog).toBeHidden();
  await expect(dialogTrigger).toBeFocused();
  await dialogTrigger.click();
  await dialog.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(dialogTrigger).toBeFocused();
  const confirmationTrigger = page.getByRole('button', { name: 'Open confirmation' });
  await expect(confirmationTrigger).toHaveCSS('background-color', 'rgb(37, 99, 235)');
  await confirmationTrigger.click();
  const confirmation = page.getByRole('dialog', { name: 'Delete project?' });
  await expect(confirmation).toBeVisible();
  await expect(confirmation.locator('.ntum-confirmation-heading svg')).toBeVisible();
  await expect(confirmation.getByText('Permanent action')).toBeVisible();
  await expect(confirmation.getByText('Affected project')).toBeVisible();
  await expect(confirmation.getByRole('button', { name: 'Cancel' })).toHaveClass(
    /ntum-button--outline/,
  );
  await expect(confirmation.getByRole('button', { name: 'Delete' })).toHaveClass(
    /ntum-button--danger/,
  );
  await expect(confirmation.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await confirmation.getByRole('button', { name: 'Delete' }).click();
  await expect(confirmation).toBeHidden();
  await expect(page.getByText('Deleted', { exact: true })).toBeVisible();
  await expect(confirmationTrigger).toBeFocused();
  await confirmationTrigger.click();
  await confirmation.press('Escape');
  await expect(confirmation).toBeHidden();
  await expect(page.getByText('Cancelled', { exact: true })).toBeVisible();
  await expect(confirmationTrigger).toBeFocused();
  const drawerTrigger = page.getByRole('button', { name: 'Open gallery drawer' });
  await expect(drawerTrigger).toHaveCSS('background-color', 'rgb(37, 99, 235)');
  await drawerTrigger.click();
  const drawer = page.getByRole('dialog', { name: 'Gallery drawer' });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole('button', { name: 'Close Gallery drawer' })).toHaveClass(
    /ntum-button--outline/,
  );
  await expect(
    drawer.getByRole('button', { name: 'Close Gallery drawer' }).locator('svg'),
  ).toBeVisible();
  await drawer.getByRole('button', { name: 'Close Gallery drawer' }).click();
  await expect(drawer).toBeHidden();
  await expect(drawerTrigger).toBeFocused();
  await drawerTrigger.click();
  await drawer.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(drawerTrigger).toBeFocused();
  const projectTable = page.getByRole('table', { name: 'Project summary' });
  await expect(projectTable.getByRole('rowheader', { name: 'Atlas' })).toBeVisible();
  await expect(projectTable.getByRole('columnheader', { name: 'Tasks' })).toBeVisible();
  const filterBar = page.getByRole('search', { name: 'Project filters' });
  await expect(filterBar.locator('.ntum-filter-bar-fields').getByRole('searchbox')).toBeVisible();
  await expect(
    filterBar.locator('.ntum-filter-bar-actions').getByRole('button', { name: 'Export' }),
  ).toBeVisible();
  await expect(filterBar.getByRole('searchbox', { name: 'Filter projects' })).toHaveValue('Atlas');
  await filterBar.getByRole('button', { name: 'Clear filters' }).click();
  await expect(filterBar.getByRole('searchbox', { name: 'Filter projects' })).toHaveValue('');
  const activeFilters = page.locator('ntum-active-filters').first();
  await expect(activeFilters.locator('ntum-badge [data-variant="tag"]')).toHaveCount(2);
  await activeFilters.getByRole('button', { name: 'Remove Region filter' }).click();
  await expect(activeFilters.getByText('Region: North')).toHaveCount(0);
  const formFilters = page.locator('ntum-active-filters').nth(1);
  await expect(page.getByText('Form active filters: 3')).toBeVisible();
  await expect(formFilters.getByText('2026-10-01 – 2026-10-31')).toBeVisible();
  await formFilters.getByRole('button', { name: 'Remove Region filter' }).first().click();
  await expect(formFilters.getByText(/Region:\s*South/)).toBeVisible();
  await expect(page.getByText('Form active filters: 2')).toBeVisible();
  await formFilters.getByRole('button', { name: 'Clear all filters' }).click();
  await expect(page.getByText('Form active filters: 0')).toBeVisible();
  const tablist = page.getByRole('tablist', { name: 'Project sections' });
  const overviewTab = tablist.getByRole('tab', { name: 'Overview' });
  await overviewTab.focus();
  await overviewTab.press('ArrowRight');
  await expect(tablist.getByRole('tab', { name: 'Activity' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.getByRole('tabpanel', { name: 'Activity' })).toContainText('Recent activity');
  const statusTabs = page.getByRole('tablist', { name: 'Status sections' });
  await expect(statusTabs.getByRole('tab', { name: /All/ })).toContainText('11');
  await statusTabs.getByRole('tab', { name: /Open/ }).click();
  await expect(page.getByRole('tabpanel', { name: /Open/ })).toContainText('Open projects');
  const accordion = page.locator('ntum-accordion');
  await accordion.locator('summary').filter({ hasText: 'Summary' }).click();
  await expect(accordion.locator('details').first()).toHaveAttribute('open', '');
  const projectedAccordion = page.locator('ntum-accordion').nth(1);
  await projectedAccordion.locator('summary').click();
  await expect(projectedAccordion.locator('details')).toHaveAttribute('open', '');
  await expect(
    projectedAccordion.getByText('Use this code when exporting the project.'),
  ).toBeVisible();
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb', exact: true });
  await expect(breadcrumb.getByRole('link', { name: 'Projects' })).toHaveAttribute(
    'href',
    '#table-title',
  );
  await expect(breadcrumb.getByText('Atlas')).toHaveAttribute('aria-current', 'page');
  const routeBreadcrumb = page.getByRole('navigation', { name: 'Route breadcrumb' });
  await expect(routeBreadcrumb.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
    'href',
    '#breadcrumb-title',
  );
  await expect(routeBreadcrumb.getByRole('link', { name: 'Projects' })).toHaveAttribute(
    'href',
    '/projects',
  );
  await expect(routeBreadcrumb.locator('[aria-current="page"] svg')).toBeVisible();
  await routeBreadcrumb.getByRole('link', { name: 'Projects' }).click();
  await expect(page.getByText('Route selected: /projects')).toBeVisible();
  const stepper = page.getByRole('navigation', { name: 'Project progress' });
  await expect(stepper.getByText('Review')).toHaveAttribute('aria-current', 'step');
  await expect(stepper.getByRole('button', { name: 'Go to Details' })).toHaveClass(
    /ntum-button--outline/,
  );
  await stepper.getByRole('button', { name: 'Go to Details' }).click();
  await expect(stepper.getByText('Details')).toHaveAttribute('aria-current', 'step');
  await page.getByRole('button', { name: 'Project actions', exact: true }).click();
  const menu = page.getByRole('menu', { name: 'Project actions', exact: true });
  await menu.getByRole('menuitem', { name: 'Edit project' }).click();
  await expect(page.getByText('Last action: edit')).toBeVisible();
  const menuTrigger = page.getByRole('button', { name: 'Project actions', exact: true });
  await expect(menuTrigger).toHaveClass(/ntum-button--outline/);
  await menuTrigger.focus();
  await menuTrigger.press('ArrowDown');
  await expect(menu.getByRole('menuitem', { name: 'Edit project' })).toBeFocused();
  await menu.getByRole('menuitem', { name: 'Edit project' }).press('ArrowDown');
  await expect(menu.getByRole('menuitem', { name: 'Share project' })).toBeFocused();
  await menu.getByRole('menuitem', { name: 'Share project' }).press('Escape');
  await expect(menuTrigger).toBeFocused();
  const tableMenuTrigger = page.getByRole('button', { name: 'Table actions' });
  await expect(tableMenuTrigger).toHaveClass(/ntum-button--icon-only/);
  await expect(tableMenuTrigger).toHaveClass(/ntum-button--ghost/);
  await expect(tableMenuTrigger.locator('svg')).toBeVisible();
  await tableMenuTrigger.click();
  const tableMenuItem = page
    .getByRole('menu', { name: 'Table actions' })
    .getByRole('menuitem', { name: 'View row' });
  await expect(tableMenuItem).toHaveClass(/ntum-button--menu/);
  await tableMenuItem.click();
  await expect(page.getByText('Last action: view')).toBeVisible();
  const projectedTrigger = page.getByRole('button', { name: 'More project actions' });
  await expect(projectedTrigger).toHaveAttribute('aria-haspopup', 'menu');
  await projectedTrigger.click();
  await expect(projectedTrigger).toHaveAttribute('aria-expanded', 'true');
  const projectedMenu = page.getByRole('menu', { name: 'More project actions' });
  await expect(projectedMenu.getByText('Signed in as Ada')).toBeVisible();
  await expect(projectedMenu.getByRole('separator')).toHaveCount(1);
  const triggerBox = await projectedTrigger.boundingBox();
  const menuBox = await projectedMenu.boundingBox();
  const viewportWidth = page.viewportSize()?.width ?? 0;
  expect(menuBox && menuBox.x >= 0 && menuBox.x + menuBox.width <= viewportWidth + 1).toBeTruthy();
  if (triggerBox && menuBox && triggerBox.x + triggerBox.width >= menuBox.width + 8) {
    expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(triggerBox.x + triggerBox.width + 1);
  }
  const sharing = projectedMenu.getByRole('menuitem', { name: 'Share project' });
  await sharing.press('ArrowRight');
  const submenu = page.getByRole('menu', { name: 'Share project' });
  await expect(submenu.getByRole('menuitem', { name: 'Copy link' })).toBeFocused();
  const submenuBox = await submenu.boundingBox();
  const viewportHeight = page.viewportSize()?.height ?? 0;
  expect(
    submenuBox &&
      submenuBox.x >= 0 &&
      submenuBox.x + submenuBox.width <= viewportWidth + 1 &&
      submenuBox.y >= 0 &&
      submenuBox.y + submenuBox.height <= viewportHeight + 1,
  ).toBeTruthy();
  await submenu.getByRole('menuitem', { name: 'Copy link' }).press('ArrowLeft');
  await expect(sharing).toBeFocused();
  await sharing.press('ArrowRight');
  await submenu.getByRole('menuitem', { name: 'Copy link' }).click();
  await expect(page.getByText('Last action: copy-link')).toBeVisible();
  await expect(projectedTrigger).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Choose region' }).click();
  const dropdown = page.getByRole('listbox', { name: 'Choose region' });
  await dropdown.getByRole('option', { name: 'South' }).click();
  await expect(page.getByRole('button', { name: 'Choose region' })).toHaveText('South');
  const dropdownTrigger = page.getByRole('button', { name: 'Choose region' });
  await dropdownTrigger.focus();
  await dropdownTrigger.press('ArrowDown');
  await expect(dropdown.getByRole('option', { name: 'North' })).toBeFocused();
  await dropdown.getByRole('option', { name: 'North' }).press('ArrowDown');
  await expect(dropdown.getByRole('option', { name: 'South' })).toBeFocused();
  await dropdown.getByRole('option', { name: 'South' }).press('Escape');
  await expect(dropdownTrigger).toBeFocused();
  const teams = page
    .locator('ntum-dropdown')
    .filter({ has: page.getByRole('button', { name: 'Teams' }) });
  await teams.getByRole('button', { name: 'Teams' }).click();
  await teams.getByRole('option', { name: 'North team' }).click();
  await teams.getByRole('option', { name: 'South team' }).click();
  await expect(teams.getByRole('option', { name: 'West team' })).toBeDisabled();
  await expect(page.getByText('Selected team IDs: 1, 2')).toBeVisible();
  await teams.getByRole('option', { name: 'North team' }).click();
  await expect(teams.getByRole('option', { name: 'West team' })).toBeEnabled();
  await teams.getByRole('option', { name: 'South team' }).press('Escape');
  const name = page.getByRole('textbox', { name: /Your name/ });
  await name.fill('Grace');
  await expect(page.getByText('Value: Grace')).toBeVisible();
  await name.fill('');
  await name.press('Tab');
  await expect(page.getByRole('alert').filter({ hasText: 'Enter your name' })).toHaveText(
    'Enter your name',
  );
  const notes = page.getByRole('textbox', { name: 'Project notes' });
  await notes.fill('  Updated notes  ');
  await notes.blur();
  await expect(notes).toHaveValue('Updated notes');
  const richNotes = page.getByRole('textbox', { name: 'Rich notes' });
  await expect(richNotes).toContainText('Rich project notes');
  await richNotes.fill('Updated rich notes');
  await expect(page.locator('#gallery-rich-notes-value')).toContainText(
    '<p>Updated rich notes</p>',
  );
  const checkbox = page.getByRole('checkbox', { name: /Accept the terms/ });
  await checkbox.check();
  await expect(checkbox).toBeChecked();
  const partialCheckbox = page.getByRole('checkbox', { name: 'Some projects selected' });
  await expect(partialCheckbox).toHaveJSProperty('indeterminate', true);
  await partialCheckbox.check();
  await expect(partialCheckbox).toHaveJSProperty('indeterminate', false);
  await expect(page.getByRole('checkbox', { name: 'Select all projects' })).toBeVisible();
  const teamGroup = page.getByRole('group', { name: 'Teams' });
  await expect(teamGroup.getByRole('checkbox', { name: 'North' })).toBeChecked();
  await teamGroup.getByRole('checkbox', { name: 'South' }).check();
  await expect(page.getByText('Selected teams: 1, 2')).toBeVisible();
  const controlSwitch = page.getByRole('switch', { name: 'Notifications' });
  await controlSwitch.check();
  await expect(controlSwitch).toBeChecked();
  const settingSwitch = page.getByRole('switch', { name: 'Dark mode preference' });
  await expect(settingSwitch).toHaveAttribute('name', 'darkMode');
  await expect(settingSwitch.locator('..')).toHaveAttribute('data-variant', 'setting');
  const settingLabel = await settingSwitch.locator('..').locator('label').boundingBox();
  const settingControl = await settingSwitch.boundingBox();
  expect(settingLabel!.x).toBeLessThan(settingControl!.x);
  await settingSwitch.check();
  await expect(settingSwitch).toBeChecked();
  await expect(page.getByRole('textbox', { name: 'Project code' })).toBeVisible();
  await expect(page.getByRole('alert').filter({ hasText: 'Enter a project code' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Notification email' })).toBeVisible();
  const notificationField = page.locator('ntum-field').filter({ hasText: 'Notification email' });
  await expect(notificationField.locator('label')).toContainText('*');
  await expect(notificationField.locator('svg[aria-hidden="true"]')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Validation help' })).toHaveAttribute(
    'href',
    '#form-error-message-title',
  );
  const fieldSetting = page.locator('ntum-field').filter({ hasText: 'Field dark mode' });
  await expect(fieldSetting.locator('.ntum-field')).toHaveAttribute('data-variant', 'setting');
  await expect(fieldSetting.locator('.ntum-field-description')).toContainText('dark theme');
  await fieldSetting.getByRole('switch', { name: 'Field dark mode' }).check();
  await expect(fieldSetting.getByRole('switch', { name: 'Field dark mode' })).toBeChecked();
  await expect(
    page.getByRole('alert').filter({ hasText: 'Please enter a valid company email address.' }),
  ).toBeVisible();
  const region = page.getByRole('combobox', { name: /Region/ });
  await region.selectOption('south');
  await expect(region).toHaveValue('south');
  const deliveryGroup = page.getByRole('group', { name: /Delivery method/ });
  await deliveryGroup.getByRole('radio', { name: 'Mail' }).check();
  await expect(deliveryGroup.getByRole('radio', { name: 'Mail' })).toBeChecked();
  const priorityGroup = page.getByRole('group', { name: 'Priority' });
  await expect(priorityGroup.getByRole('radio', { name: 'Normal' })).toBeChecked();
  await priorityGroup.getByRole('radio', { name: 'Normal' }).focus();
  await priorityGroup.getByRole('radio', { name: 'Normal' }).press('ArrowDown');
  await expect(priorityGroup.getByRole('radio', { name: 'Urgent' })).toBeChecked();
  await expect(page.getByText('Selected priority: 2')).toBeVisible();
  await expect(priorityGroup.getByRole('radio', { name: 'Hidden priority' })).toBeVisible();
  const quantity = page.getByRole('spinbutton', { name: /Quantity/ });
  await quantity.fill('3.5');
  await expect(quantity).toHaveValue('3.5');
  const hours = page.getByRole('textbox', { name: 'Hours' });
  await hours.fill('a1-2.3');
  await expect(hours).toHaveValue('123');
  const decimalQuantity = page.getByRole('textbox', { name: 'Decimal quantity' });
  await decimalQuantity.fill('12,345x');
  await expect(decimalQuantity).toHaveValue('12,34');
  const completion = page.getByRole('spinbutton', { name: /Completion \(%\)/ });
  await completion.fill('62.5');
  await expect(completion).toHaveValue('62.5');
  const completionRate = page.getByRole('textbox', { name: /Completion rate/ });
  await completionRate.fill('42,345x');
  await expect(completionRate).toHaveValue('42.34');
  const budget = page.getByRole('spinbutton', { name: /Budget \(CAD\)/ });
  await budget.fill('150.25');
  await expect(budget).toHaveValue('150.25');
  const hourlyRate = page.getByRole('textbox', { name: /Hourly rate/ });
  await expect(hourlyRate).toHaveValue('16.60');
  await hourlyRate.fill('12,345x');
  await expect(hourlyRate).toHaveValue('12.34');
  await hourlyRate.fill('5');
  await hourlyRate.blur();
  await expect(hourlyRate).toHaveValue('5.00');
  await expect(page.getByRole('textbox', { name: /Calculated amount/ })).toHaveValue('12.30');
  const codeName = page.getByRole('textbox', { name: 'Code name' });
  await codeName.fill('APP');
  await expect(codeName).toHaveValue('APP');
  const chatMessage = page.getByRole('textbox', { name: 'Chat message' });
  await expect(chatMessage).toHaveAttribute('data-variant', 'chat');
  await chatMessage.fill('  Hello world  ');
  await chatMessage.press('Tab');
  await expect(chatMessage).toHaveValue('Hello world');
  const referenceValue = page.getByRole('textbox', { name: 'Reference value' });
  await expect(referenceValue).toHaveAttribute('data-variant', 'value');
  await expect(referenceValue).toHaveAttribute('readonly', '');
  const contactEmail = page.getByRole('textbox', { name: 'Contact email' });
  await expect(
    page.locator('ntum-email-input').first().locator('.ntum-email-input-icon'),
  ).toBeVisible();
  await contactEmail.fill('  grace@example.com  ');
  await contactEmail.press('Tab');
  await expect(contactEmail).toHaveValue('grace@example.com');
  const readonlyEmail = page.getByRole('textbox', { name: 'Readonly email' });
  await expect(readonlyEmail).toHaveAttribute('readonly', '');
  await expect(
    page.locator('ntum-email-input').last().locator('.ntum-email-input-icon'),
  ).toHaveCount(0);
  const passwordInput = page.locator('ntum-password-input').first();
  const password = passwordInput.locator('input');
  await expect(password).toHaveAttribute('type', 'password');
  await expect(
    passwordInput.getByRole('button', { name: 'Show password' }).locator('svg'),
  ).toBeVisible();
  await expect(page.locator('ntum-password-input').last().locator('button')).toHaveCount(0);
  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await expect(page.getByRole('button', { name: 'Hide password' })).toBeVisible();
  const contactPhone = page.getByRole('textbox', { name: 'Contact phone' });
  await contactPhone.fill('+15145550123');
  await expect(contactPhone).toHaveValue('+15145550123');
  const countryPhone = page.locator('ntum-phone-input').last();
  await expect(countryPhone.locator('input[type="tel"]')).toHaveValue('123 456-789');
  await countryPhone.getByRole('button', { name: 'Country phone country code' }).click();
  await countryPhone.getByRole('option', { name: '+33' }).click();
  await expect(countryPhone.locator('input[type="tel"]')).toHaveValue('1 23 45 67 89');
  const searchQuery = page
    .locator('ntum-search-input')
    .getByRole('searchbox', { name: 'Search components' });
  await expect(
    page.getByRole('region', { name: 'Search input' }).locator('svg').first(),
  ).toBeVisible();
  await searchQuery.fill('button');
  await expect(page.getByText('Debounced search: button')).toBeVisible();
  await searchQuery.press('Enter');
  await expect(page.getByText('Last search: button')).toBeVisible();
  await page
    .getByRole('region', { name: 'Search input' })
    .getByRole('button', { name: 'Clear search' })
    .click();
  await expect(searchQuery).toHaveValue('');
  const framework = page.getByRole('combobox', { name: 'Framework' });
  await framework.fill('Re');
  await expect(page.getByRole('option', { name: 'React' })).toBeVisible();
  await framework.press('Enter');
  await expect(framework).toHaveValue('React');
  const recipientAutocomplete = page
    .locator('ntum-autocomplete')
    .filter({ has: page.getByRole('button', { name: 'Recipient' }) });
  await recipientAutocomplete.getByRole('button', { name: 'Recipient' }).click();
  await recipientAutocomplete.getByRole('combobox', { name: 'Search' }).fill('Grace');
  await recipientAutocomplete.getByRole('option', { name: /Grace Hopper/ }).click();
  await expect(recipientAutocomplete.getByRole('button', { name: 'Recipient' })).toContainText(
    'Grace Hopper',
  );
  await expect(page.getByText('Selected recipient ID: 2')).toBeVisible();
  const startDate = page.locator('ntum-date-picker input[type="date"]');
  await startDate.fill('2026-12-20');
  await expect(startDate).toHaveValue('2026-12-20');
  const datePicker = page.locator('ntum-date-picker');
  const calendarTrigger = datePicker.getByRole('button', { name: 'Open Start date calendar' });
  await calendarTrigger.click();
  const datePanel = datePicker.getByRole('dialog', { name: 'Start date calendar' });
  await expect(datePanel).toBeVisible();
  await datePanel.locator('[data-date="2026-12-21"]').click();
  await expect(startDate).toHaveValue('2026-12-21');
  await expect(datePanel).toBeHidden();
  await expect(calendarTrigger).toBeFocused();
  const startTime = page.locator('ntum-time-picker input[type="time"]');
  await startTime.fill('10:45');
  await expect(startTime).toHaveValue('10:45');
  const tripDates = page.locator('ntum-date-range-picker').last();
  const rangeTrigger = tripDates.locator('.ntum-date-range-picker-trigger');
  await rangeTrigger.click();
  const firstMonth = tripDates.locator('ntum-calendar').first();
  await firstMonth.locator('[data-date="2026-12-16"]').click();
  await firstMonth.locator('[data-date="2026-12-22"]').click();
  await tripDates.getByRole('button', { name: 'Apply' }).click();
  await expect(rangeTrigger).toContainText('Dec 16, 2026 – Dec 22, 2026');
  const attachments = page.getByLabel('Attachments');
  await attachments.setInputFiles({
    name: 'example.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('hello'),
  });
  await expect(
    page.getByRole('list', { name: 'Selected files' }).getByText('example.txt'),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Clear files' })).toHaveClass(
    /ntum-button--outline/,
  );
  await expect(page.getByRole('button', { name: 'Clear files' }).locator('svg')).toBeVisible();
  await page.getByRole('button', { name: 'Clear files' }).click();
  await expect(page.getByRole('list', { name: 'Selected files' })).toHaveCount(0);
  await expect(page.locator('.theme-swatch')).toHaveCSS('background-color', 'rgb(37, 99, 235)');
  await expect(page.locator('.theme-swatch')).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(page.locator('.theme-swatch')).toHaveCSS(
    '-webkit-text-fill-color',
    'rgb(255, 255, 255)',
  );
  await page.screenshot({
    path: testInfo.outputPath('docs-button-light.png'),
    fullPage: true,
    animations: 'disabled',
  });

  await page.getByRole('button', { name: 'Dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(15, 23, 42)');
  await expect(page.locator('.theme-swatch')).toHaveCSS('background-color', 'rgb(96, 165, 250)');
  await expect(page.locator('.theme-swatch')).toHaveCSS('color', 'rgb(15, 23, 42)');
  await expect(page.locator('.theme-swatch')).toHaveCSS(
    '-webkit-text-fill-color',
    'rgb(15, 23, 42)',
  );
  await expect(page.getByRole('button', { name: 'Primary' })).toHaveCSS('color', 'rgb(15, 23, 42)');
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
  await page.screenshot({
    path: testInfo.outputPath('docs-button-dark.png'),
    fullPage: true,
    animations: 'disabled',
  });
});
