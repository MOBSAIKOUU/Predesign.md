/** Exercises the editor's keyboard controls, bundled typefaces, and local persistence. */
import { expect, test } from '@playwright/test';

test('selects styles with the keyboard and keeps the title when a layout is changed', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Minimalism' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Editorial' })).toBeChecked();
  await page.getByRole('textbox', { name: 'Preview title' }).fill('Planning notes');
  await page.getByRole('combobox', { name: 'Preview layout' }).selectOption('mobile');
  await expect(page.getByLabel('iOS preview frame')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Planning notes' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Editorial' })).toBeChecked();
  await expect(page.getByText('Saved on this device')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Planning notes' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Editorial' })).toBeChecked();
  await page.getByRole('button', { name: 'Reset current design' }).click();
  await expect(page.getByRole('heading', { name: 'Project overview' })).toBeVisible();
  await expect(page.getByLabel('iOS preview frame')).toBeVisible();
});

test('applies complete palettes and bundled display typefaces', async ({ page }) => {
  await page.goto('/');
  const preview = page.locator('[data-preview-layout]');
  const title = preview.getByRole('heading');
  await page.getByRole('button', { name: 'Browse palettes' }).click();
  await page.getByRole('button', { name: 'Use Navy palette' }).click();
  await expect(preview).toHaveCSS('background-color', 'rgb(242, 239, 234)');
  await page.getByRole('combobox', { name: 'Display typeface' }).selectOption('merriweather');
  await expect(title).toHaveCSS('font-family', /Merriweather Variable/);
  expect(
    await page.evaluate(async () => {
      const [face] = await document.fonts.load('450 24px "Merriweather Variable"');
      return face?.status;
    }),
  ).toBe('loaded');
});

test('preserves an unreadable local save until the first real edit', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('predesign.current-design', '{broken'));
  await page.goto('/');
  await expect(page.getByText(/previous save is kept/)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('predesign.current-design'))).toBe(
    '{broken',
  );
  await page.getByRole('textbox', { name: 'Preview title' }).fill('Fresh title');
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('predesign.current-design')))
    .toContain('Fresh title');
});

test('continues editing with storage blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error('Blocked');
    };
    Storage.prototype.setItem = () => {
      throw new Error('Blocked');
    };
  });
  await page.goto('/');
  await expect(page.getByText('Local saving unavailable')).toBeVisible();
  await page.getByRole('textbox', { name: 'Preview title' }).fill('Draft locally');
  await expect(page.getByRole('heading', { name: 'Draft locally' })).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /download/i }).click();
  expect((await download).suggestedFilename()).toBe('predesign-minimalism.md');
});
