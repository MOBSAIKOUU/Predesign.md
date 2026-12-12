/** Measures the fixed artboards through style changes, long titles, zoom, and editor resizing. */
import { expect, test } from '@playwright/test';

test('scales the desktop preview without reflow for narrow screens, zoom, and long titles', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto('/');
  const canvas = page.getByRole('group', { name: 'Preview canvas' });
  const preview = page.locator('[data-preview-layout]');
  const frame = page.getByLabel('macOS preview frame');
  const size = () => preview.evaluate((element) => [element.offsetWidth, element.offsetHeight]);
  const frameClearance = async () => {
    const [artboard, viewport] = await Promise.all([frame.boundingBox(), canvas.boundingBox()]);
    return Math.min(
      artboard.x - viewport.x,
      artboard.y - viewport.y,
      viewport.x + viewport.width - artboard.x - artboard.width,
      viewport.y + viewport.height - artboard.y - artboard.height,
    );
  };
  expect(await size()).toEqual([1040, 640]);
  const wide = await frame.boundingBox();

  await page.getByRole('radio', { name: 'Neobrutalism' }).check();
  await page.getByRole('combobox', { name: 'Display typeface' }).selectOption('merriweather');
  await page.getByRole('textbox', { name: 'Preview title' }).fill('Long title '.repeat(44));
  expect(await size()).toEqual([1040, 640]);
  expect((await frame.boundingBox()).height).toBe(wide.height);

  await page.setViewportSize({ width: 390, height: 820 });
  await expect.poll(frameClearance).toBeGreaterThan(10);
  expect((await frame.boundingBox()).width).toBeLessThan(wide.width);
  await expect(canvas).toHaveCSS('background-image', 'none');
  expect(await canvas.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
  expect(await size()).toEqual([1040, 640]);

  await page.getByRole('combobox', { name: 'Preview zoom' }).selectOption('1.5');
  await expect.poll(async () => (await frame.boundingBox()).width).toBe(1563);
  expect(await size()).toEqual([1040, 640]);
  await page.getByRole('button', { name: 'Fit preview' }).click();
  await expect.poll(frameClearance).toBeGreaterThan(10);
});

test('gives the fitted mobile preview usable space in landscape', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Preview layout' }).selectOption('mobile');
  const frame = page.getByLabel('iOS preview frame');
  await expect.poll(async () => (await frame.boundingBox()).width).toBeGreaterThan(85);
  const title = page.getByRole('textbox', { name: 'Preview title' });
  await title.fill('Landscape preview');
  await expect(frame.getByRole('heading', { name: 'Landscape preview' })).toBeVisible();
});

test('keeps the preview reachable in a short, narrow workspace', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 });
  await page.goto('/');
  const canvas = page.getByRole('group', { name: 'Preview canvas' });
  const frame = page.getByLabel('macOS preview frame');
  await expect.poll(() => canvas.evaluate((element) => element.clientHeight)).toBeGreaterThan(100);
  await frame.scrollIntoViewIfNeeded();
  await expect(frame).toBeInViewport({ ratio: 0.99 });
});
