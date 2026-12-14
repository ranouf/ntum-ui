import { expect, test } from '@playwright/test';

test('documents working button variants', async ({ page }, testInfo) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Button' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Primary' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Secondary' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Outline' })).toBeVisible();
  await expect(page.locator('.theme-swatch')).toHaveCSS('background-color', 'rgb(15, 118, 110)');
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
  await expect(page.locator('.theme-swatch')).toHaveCSS('background-color', 'rgb(15, 118, 110)');
  await expect(page.locator('.theme-swatch')).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(page.locator('.theme-swatch')).toHaveCSS(
    '-webkit-text-fill-color',
    'rgb(255, 255, 255)',
  );
  await expect(page.getByRole('button', { name: 'Primary' })).toHaveCSS(
    'color',
    'rgb(255, 255, 255)',
  );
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
