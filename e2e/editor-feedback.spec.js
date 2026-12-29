import { test, expect } from '@playwright/test';

test('Help closes on Escape and outside clicks and returns keyboard focus', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByLabel('How Predesign.md works');
  const help = page.getByText('How to use');
  await trigger.click();
  await expect(help).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(help).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole('heading', { name: 'Design Palette' }).click();
  await expect(help).toBeHidden();
});

test('marks the active style and palette without card borders in either theme', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Bento' }).check();
  await page.getByRole('button', { name: 'Browse palettes' }).click();
  const navy = page.getByRole('button', { name: 'Use Navy palette' });
  await navy.click();
  await page.mouse.move(0, 0);
  const style = page.locator('label').filter({ has: page.getByRole('radio', { name: 'Bento' }) });
  const slate = page.getByRole('button', { name: 'Use Slate palette' });
  for (const theme of ['dark', 'light']) {
    await expect(page.locator('html')).toHaveAttribute('data-interface-theme', theme);
    await expect(style).toHaveCSS('border-width', '0px');
    await expect(style).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(navy).toHaveCSS('border-width', '0px');
    await expect(navy).toHaveAttribute('aria-pressed', 'true');
    await expect(navy).not.toHaveCSS(
      'background-color',
      await slate.evaluate((el) => getComputedStyle(el).backgroundColor),
    );
    await page.getByRole('switch', { name: 'Dark mode' }).click();
  }
});

test('undo steps back through design changes across fonts, styles, and preview title', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByText('Minimalism default')).toBeVisible();
  const font = page.getByLabel('Display typeface');
  await font.selectOption('montserrat');
  await page.getByRole('radio', { name: 'Editorial' }).check();
  await page.getByLabel('Preview title').fill('Keep this');
  const undo = page.getByRole('button', { name: 'Undo' });
  await undo.click();
  await expect(page.getByLabel('Preview title')).toHaveValue('Project overview');
  await undo.click();
  await expect(font).toHaveValue('montserrat');
  await page.reload();
  await expect(font).toHaveValue('montserrat');
});

test('portrait panes expand independently and failed writes stay visible', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error('Storage full');
    };
  });
  await page.goto('/');
  await page.getByLabel('Expand controls').click();
  await expect(page.getByLabel('Website preview')).toBeHidden();
  await page.getByLabel('Preview title').fill('Example');
  await expect(page.getByText('Local saving unavailable')).toBeInViewport();
  await page.getByLabel('Expand preview').click();
  await expect(page.getByLabel('Preview title')).toBeHidden();
  await expect(page.getByLabel('Website preview')).toBeVisible();
  await page.getByLabel('Expand preview').click();
  await expect(page.getByLabel('Preview title')).toHaveValue('Example');
});

test('landscape color fields have space for the whole value', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.goto('/');
  await page.getByText('Advanced appearance').click();
  const colorFields = page.getByRole('textbox', { name: / hex$/ });
  await expect(colorFields).toHaveCount(6);
  for (const input of await colorFields.all()) {
    expect((await input.boundingBox()).width).toBeGreaterThan(65);
  }
  const hex = page.getByLabel('Accent hex');
  await page.getByText('Accent', { exact: true }).click();
  await expect(hex).toBeFocused();
  const original = await hex.inputValue();
  await hex.fill('bad');
  await hex.press('Enter');
  await expect(hex).toHaveValue(original);
  const preview = page.getByLabel('Website preview');
  const before = await preview.boundingBox();
  await page.getByLabel('Expand preview').click();
  await expect.poll(async () => (await preview.boundingBox()).width).toBeGreaterThan(before.width);
  expect((await preview.boundingBox()).height).toBeGreaterThanOrEqual(before.height);
});

test('switching a paused entrance shows all regions and disables Pause after playback', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByText('Advanced appearance').click();
  const effect = page.getByLabel('Motion effect');
  await effect.selectOption('stagger');
  const pause = page.getByLabel('Pause preview motion');
  await pause.click();
  await effect.selectOption('fade');
  await expect(pause).toBeDisabled();
  await expect
    .poll(() =>
      page
        .locator('[data-motion-region]')
        .evaluateAll((nodes) => nodes.every((node) => getComputedStyle(node).opacity === '1')),
    )
    .toBe(true);
});

test('download errors appear on screen', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    URL.createObjectURL = () => {
      throw new Error('Download failed');
    };
  });
  await page.getByRole('button', { name: /Download/ }).click();
  await expect(page.getByText(/brief could not be downloaded/)).toBeVisible();
});
