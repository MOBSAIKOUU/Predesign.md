/** Verifies editor color modes, saved preferences, preview isolation, responsive controls, and the supplied branding in a real browser. */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

async function previewAppearance(preview) {
  return preview.evaluate((frame) =>
    [frame, ...frame.querySelectorAll('*')].map((element) => {
      const style = getComputedStyle(element);
      return {
        color: style.color,
        background: style.backgroundColor,
        border: style.borderColor,
        font: style.font,
        scrollbar: style.scrollbarColor,
        colorScheme: style.colorScheme,
      };
    }),
  );
}

test('defaults dark even on a light OS, remembers switching, and preserves the preview and export', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-interface-theme', 'dark');
  const preview = page.getByLabel('macOS preview frame');
  const previewBefore = await previewAppearance(preview);
  const downloadButton = page.getByRole('button', { name: /Download/ });
  const firstDownload = page.waitForEvent('download');
  await downloadButton.click();
  const markdownBefore = readFileSync(await (await firstDownload).path(), 'utf8');

  const toggle = page.getByRole('button', { name: 'Switch to light mode' });
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-interface-theme', 'light');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(245, 245, 245)');
  expect(await previewAppearance(preview)).toEqual(previewBefore);
  const secondDownload = page.waitForEvent('download');
  await downloadButton.click();
  expect(readFileSync(await (await secondDownload).path(), 'utf8')).toBe(markdownBefore);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Switch to dark mode' })).toBeVisible();
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f5f5f5');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible();
});

test('keeps narrow dashboard scrollbars and native color scheme independent of the editor mode', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const tableScroll = page.getByRole('table').locator('..');
  expect(await tableScroll.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(
    true,
  );
  const appearance = await tableScroll.evaluate((element) => ({
    scrollbar: getComputedStyle(element).scrollbarColor,
    colorScheme: getComputedStyle(element).colorScheme,
  }));
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  expect(
    await tableScroll.evaluate((element) => ({
      scrollbar: getComputedStyle(element).scrollbarColor,
      colorScheme: getComputedStyle(element).colorScheme,
    })),
  ).toEqual(appearance);
});

for (const width of [1440, 390, 320]) {
  test(`supports light-mode controls without header overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Switch to light mode' }).click();
    const toggle = page.getByRole('button', { name: 'Switch to dark mode' });
    await expect(toggle).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: /Download/ })).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await page.getByRole('button', { name: 'Choose starting layout' }).click();
    await expect(page.getByRole('radio', { name: 'Web platform', exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /Browse palettes/ }).click();
    await page.getByRole('button', { name: 'Use Navy palette' }).click();
    await page.getByRole('button', { name: 'Edit Page heading' }).click();
    await page.getByRole('textbox', { name: 'Heading', exact: true }).fill('Light workspace');
    await expect(page.getByRole('heading', { name: 'Light workspace', exact: true })).toBeVisible();
    await page.getByRole('tab', { name: /Guidance/ }).click();
    await page.getByRole('checkbox', { name: 'Typography & design tokens' }).click();
    await page.screenshot({ path: `test-results/light-guidance-${width}.png`, fullPage: true });
    await page.getByRole('tab', { name: 'Design', exact: true }).click();
    await page.screenshot({ path: `test-results/light-editor-${width}.png`, fullPage: true });
  });
}

test('loads both supplied logo variants and all dark-logo favicon assets', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const logo = page.getByRole('img', { name: 'Predesign.md logo' });
  const darkSource = await logo.getAttribute('src');
  expect(await logo.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(logo).not.toHaveAttribute('src', darkSource);
  await expect
    .poll(() => logo.evaluate((image) => image.complete && image.naturalWidth > 0))
    .toBe(true);

  const links = await page
    .locator('link[rel*="icon"]')
    .evaluateAll((elements) =>
      elements.map((element) => ({ href: element.href, sizes: element.sizes.value })),
    );
  expect(links).toHaveLength(5);
  for (const { href } of links) {
    const response = await request.get(href);
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).not.toContain('text/html');
    if (href.endsWith('.png')) {
      const size =
        href.includes('180') || href.includes('apple-touch')
          ? 180
          : href.includes('32x32')
            ? 32
            : 16;
      const data = await response.body();
      expect(data.readUInt32BE(16)).toBe(size);
      expect(data.readUInt32BE(20)).toBe(size);
    }
    if (href.endsWith('.ico')) {
      const data = await response.body();
      expect(data.readUInt16LE(2)).toBe(1);
      expect(data.readUInt16LE(4)).toBe(3);
    }
    if (href.endsWith('.svg')) {
      expect(await response.text()).toContain('#12161C');
    }
  }
});
