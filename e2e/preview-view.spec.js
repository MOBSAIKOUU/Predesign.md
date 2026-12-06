/** Checks zoomed scrolling, frame shadow clearance, template placeholders, and the reset action's tab-row placement. */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

async function chooseLayout(page, name) {
  const trigger = page.getByRole('button', { name: 'Choose starting layout' });
  if ((await trigger.textContent()) === name) return;
  await trigger.click();
  await page.getByRole('radio', { name, exact: true }).check();
  const dismiss = page.getByRole('button', { name: 'Dismiss message' });
  if (await dismiss.isVisible()) await dismiss.click();
}

async function frameClearance(page) {
  return page.locator('[data-frame]').evaluate((frame) => {
    const viewport = frame.closest('[aria-label="Preview canvas"]');
    const bounds = frame.getBoundingClientRect();
    const available = viewport.getBoundingClientRect();
    return Math.min(
      bounds.top - available.top,
      available.bottom - bounds.bottom,
      bounds.left - available.left,
      available.right - bounds.right,
    );
  });
}

test('reserves shadow space and uses consistent outer shadows across desktop and phone frames', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 640 });
  await page.goto('/');
  let previousShadows;
  for (const name of [
    'Management dashboard',
    'Web platform',
    'Mobile app',
    'Storefront',
    'Portfolio',
  ]) {
    await chooseLayout(page, name);
    await expect.poll(() => frameClearance(page)).toBeGreaterThanOrEqual(31);
    await expect
      .poll(() =>
        page
          .getByRole('group', { name: 'Preview canvas', exact: true })
          .evaluate(
            (element) =>
              element.scrollHeight <= element.clientHeight + 1 &&
              element.scrollWidth <= element.clientWidth + 1,
          ),
      )
      .toBe(true);
    const shadows = await page.locator('[data-frame]').evaluate((frame) =>
      getComputedStyle(frame)
        .boxShadow.split(/,(?![^()]*\))/)
        .map((shadow) => shadow.trim())
        .filter((shadow) => !shadow.includes('inset')),
    );
    expect(shadows.length).toBeGreaterThan(0);
    if (previousShadows) expect(shadows).toEqual(previousShadows);
    previousShadows = shadows;
  }
});

test('zooms, scrolls to editable content, and returns to Fit without changing exported design values', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 640 });
  await page.goto('/');
  const download = page.getByRole('button', { name: /Download/ });
  const beforeEvent = page.waitForEvent('download');
  await download.click();
  const before = readFileSync(await (await beforeEvent).path(), 'utf8');
  const canvas = page.getByRole('group', { name: 'Preview canvas', exact: true });
  await page.getByRole('combobox', { name: 'Preview zoom', exact: true }).selectOption('2');
  await expect
    .poll(() =>
      canvas.evaluate(
        (element) =>
          element.scrollHeight > element.clientHeight && element.scrollWidth > element.clientWidth,
      ),
    )
    .toBe(true);
  await canvas.focus();
  await page.keyboard.press('End');
  await expect.poll(() => canvas.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Edit Projects table', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Selected element' })).toBeFocused();
  const afterEvent = page.waitForEvent('download');
  await download.click();
  expect(readFileSync(await (await afterEvent).path(), 'utf8')).toBe(before);
  await page.getByRole('button', { name: 'Fit preview', exact: true }).click();
  await expect.poll(() => frameClearance(page)).toBeGreaterThanOrEqual(31);
  expect(await canvas.evaluate((element) => element.scrollTop + element.scrollLeft)).toBe(0);
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await expect(page.getByRole('combobox', { name: 'Preview zoom' })).not.toHaveValue('fit');
  await chooseLayout(page, 'Mobile app');
  await expect(page.getByRole('combobox', { name: 'Preview zoom' })).toHaveValue('fit');
});

test('keeps zoom controls and the preview usable on a narrow screen in both modes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  for (const mode of ['dark', 'light']) {
    if (mode === 'light') await page.getByRole('button', { name: 'Switch to light mode' }).click();
    const zoom = page.getByRole('combobox', { name: 'Preview zoom' });
    await expect(zoom).toBeInViewport({ ratio: 1 });
    await zoom.selectOption('1');
    const canvas = page.getByRole('group', { name: 'Preview canvas', exact: true });
    await expect
      .poll(() => canvas.evaluate((element) => element.scrollHeight > element.clientHeight))
      .toBe(true);
    await page.getByRole('button', { name: 'Fit preview' }).click();
    await expect.poll(() => frameClearance(page)).toBeGreaterThanOrEqual(31);
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1),
    ).toBe(true);
    await page.screenshot({ path: `test-results/crossgrid-${mode}.png`, fullPage: true });
  }
});

test('places Reset at the right of the tabs and retains its reset behavior', async ({ page }) => {
  await page.goto('/');
  const reset = page.getByRole('button', { name: 'Reset current design', exact: true });
  const tabs = page.getByRole('tablist', { name: 'Editor panels' });
  const resetBounds = await reset.boundingBox();
  const tabsBounds = await tabs.boundingBox();
  expect(resetBounds.x).toBeGreaterThan(tabsBounds.x + tabsBounds.width);
  expect(resetBounds.y).toBeGreaterThanOrEqual(tabsBounds.y - 1);
  expect(resetBounds.y + resetBounds.height).toBeLessThanOrEqual(
    tabsBounds.y + tabsBounds.height + 1,
  );
  await page.getByRole('button', { name: 'Edit Page heading' }).click();
  await page.getByRole('textbox', { name: 'Heading', exact: true }).fill('Edited page');
  await reset.click();
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible();
});

test('keeps dashboard footer placeholders as neutral horizontal bars', async ({ page }) => {
  await page.goto('/');
  const footer = page.locator('[data-frame] main > div').last();
  const bars = footer.locator('[data-preview-skeleton] > *');
  await expect(bars).toHaveCount(2);
  for (const bar of await bars.all()) {
    expect(
      await bar.evaluate((element) => {
        const style = getComputedStyle(element);
        return parseFloat(style.width) / parseFloat(style.height);
      }),
    ).toBeGreaterThan(5);
  }
});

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
