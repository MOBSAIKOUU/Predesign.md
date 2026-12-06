/** Checks the shared preview toolbar and verifies that zoom changes never leave either end of the frame unreachable. */
import { expect, test } from '@playwright/test';

for (const width of [1440, 1024, 844, 769, 390, 320]) {
  test(`aligns zoom controls with Live preview at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const label = page.getByText('Live preview', { exact: false });
    const controls = page.getByRole('group', { name: 'Preview view controls', exact: true });
    const labelBounds = await label.boundingBox();
    const controlsBounds = await controls.boundingBox();
    expect(
      Math.abs(
        labelBounds.y + labelBounds.height / 2 - controlsBounds.y - controlsBounds.height / 2,
      ),
    ).toBeLessThanOrEqual(1);
    const textBounds = await label.evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return { right: range.getBoundingClientRect().right };
    });
    expect(textBounds.right + 6).toBeLessThanOrEqual(controlsBounds.x);
    await expect(controls).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });
}

test('keeps frame ends reachable and starts manual zoom changes at the top', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 760 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Choose starting layout' }).click();
  await page.getByRole('radio', { name: 'Editorial', exact: true }).check();
  await page.getByRole('button', { name: 'Dismiss message' }).click();
  const canvas = page.getByRole('group', { name: 'Preview canvas', exact: true });
  const zoom = page.getByRole('combobox', { name: 'Preview zoom', exact: true });
  await zoom.selectOption('1.5');
  await canvas.evaluate((element) => {
    element.scrollTop = 0;
  });
  const topClearance = () =>
    canvas.evaluate(
      (element) =>
        element.querySelector('[data-frame]').getBoundingClientRect().top -
        element.getBoundingClientRect().top,
    );
  const bottomClearance = () =>
    canvas.evaluate(
      (element) =>
        element.getBoundingClientRect().bottom -
        element.querySelector('[data-frame]').getBoundingClientRect().bottom,
    );
  await expect.poll(topClearance).toBeGreaterThanOrEqual(31);
  await canvas.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect.poll(bottomClearance).toBeGreaterThanOrEqual(31);
  await zoom.selectOption('1.25');
  await expect.poll(() => canvas.evaluate((element) => element.scrollTop)).toBe(0);
  await expect.poll(topClearance).toBeGreaterThanOrEqual(31);
  await canvas.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await page.getByRole('button', { name: 'Zoom out', exact: true }).click();
  await expect.poll(() => canvas.evaluate((element) => element.scrollTop)).toBe(0);
  await page.getByRole('button', { name: 'Fit preview', exact: true }).click();
  await expect.poll(topClearance).toBeGreaterThanOrEqual(31);
  await expect.poll(bottomClearance).toBeGreaterThanOrEqual(31);
  await page.screenshot({ path: 'test-results/preview-toolbar-fit.png', fullPage: true });
});
