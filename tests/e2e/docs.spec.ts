import { expect, test } from '@playwright/test';

test('documents working button variants', async ({ page }, testInfo) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Button' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Primary' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Secondary' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Outline' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('docs-button.png'), fullPage: true });
});
