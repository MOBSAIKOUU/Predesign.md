/** Checks the behavior of modified and ordinary wheel gestures on the fixed preview canvas. */
import { expect, test } from '@playwright/test';

test('zooms in and out with Ctrl or Command plus the wheel while ordinary scrolling still pans', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 640 });
  await page.goto('/');
  const canvas = page.getByRole('group', { name: 'Preview canvas', exact: true });
  const zoom = page.getByRole('combobox', { name: 'Preview zoom', exact: true });
  await zoom.selectOption('1');
  const bounds = await canvas.boundingBox();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  const pageScale = await page.evaluate(() => devicePixelRatio);

  for (const modifier of ['Control', 'Meta']) {
    await page.keyboard.down(modifier);
    try {
      const before = Number(await zoom.inputValue());
      await page.mouse.wheel(0, -120);
      await expect.poll(async () => Number(await zoom.inputValue())).toBeGreaterThan(before);
      const enlarged = Number(await zoom.inputValue());
      await page.mouse.wheel(0, 120);
      await expect.poll(async () => Number(await zoom.inputValue())).toBeLessThan(enlarged);
    } finally {
      await page.keyboard.up(modifier);
    }
  }

  const zoomBeforeScroll = await zoom.inputValue();
  const scrollBefore = await canvas.evaluate((element) => element.scrollTop);
  await page.mouse.wheel(0, 200);
  await expect
    .poll(() => canvas.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(scrollBefore);
  await expect(zoom).toHaveValue(zoomBeforeScroll);
  expect(await page.evaluate(() => devicePixelRatio)).toBe(pageScale);

  await page.keyboard.down('Control');
  try {
    await page.mouse.wheel(0, -10000);
    await expect(zoom).toHaveValue('2');
    await page.mouse.wheel(0, 10000);
    await expect(zoom).toHaveValue('0.1');
    // Repeating the gesture at its limit must not affect a later dropdown zoom.
    await page.mouse.wheel(0, 10000);
  } finally {
    await page.keyboard.up('Control');
  }
  await zoom.selectOption('2');
  expect(await canvas.evaluate((element) => element.scrollTop + element.scrollLeft)).toBe(0);
  await page.getByRole('button', { name: 'Fit preview' }).click();
  await expect(zoom).toHaveValue('fit');
});
