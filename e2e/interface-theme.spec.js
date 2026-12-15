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

  const toggle = page.getByRole('switch', { name: 'Dark mode' });
  await expect(toggle).toBeChecked();
  const switchIcon = toggle.locator('svg[data-jiggicon="toggle-left"]');
  const thumbOffset = () =>
    switchIcon.evaluate((icon) => {
      const track = icon.getBoundingClientRect();
      const thumb = icon.querySelector('[data-rig-layer="1"]').getBoundingClientRect();
      return thumb.x + thumb.width / 2 - (track.x + track.width / 2);
    });
  await expect.poll(thumbOffset).toBeGreaterThan(0);
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).not.toBeChecked();
  await expect.poll(thumbOffset).toBeLessThan(0);
  await expect(page.locator('html')).toHaveAttribute('data-interface-theme', 'light');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(242, 243, 246)');
  expect(await previewAppearance(preview)).toEqual(previewBefore);
  const secondDownload = page.waitForEvent('download');
  await downloadButton.click();
  expect(readFileSync(await (await secondDownload).path(), 'utf8')).toBe(markdownBefore);
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-checked', 'false');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#ffffff');
  await toggle.click();
  await page.reload();
  await expect(toggle).toBeChecked();
});

for (const width of [1440, 390, 320, 280]) {
  test(`supports light-mode controls without header overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const toggle = page.getByRole('switch', { name: 'Dark mode' });
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    await expect(toggle).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: /Download/ })).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    const styleName = page.getByText('Neobrutalism', { exact: true });
    await page.getByRole('radio', { name: 'Neobrutalism' }).check();
    expect(await styleName.evaluate((name) => name.scrollWidth - name.clientWidth)).toBe(0);
    await page.getByRole('combobox', { name: 'Preview layout' }).selectOption('platform');
    await page.getByRole('button', { name: 'Browse palettes' }).click();
    await page.getByRole('button', { name: 'Use Navy palette' }).click();
    await page.getByRole('textbox', { name: 'Preview title' }).fill('Light workspace');
    await expect(page.getByRole('heading', { name: 'Light workspace' })).toBeVisible();
  });
}

test('loads decorative icons locally and keeps the preview lock independent of the editor theme', async ({
  page,
}) => {
  await page.goto('/');
  const editorIcons = page.locator('summary img, legend img, aside h2 img');
  const lock = page.getByLabel('macOS preview frame').locator('img');
  await expect(editorIcons).toHaveCount(4);
  await expect(lock).toHaveCount(1);
  for (const icon of [...(await editorIcons.all()), lock]) {
    await expect(icon).toBeVisible();
    await expect(icon).toHaveAttribute('alt', '');
    expect(
      await icon.evaluate(
        (img) =>
          img.naturalWidth > 0 &&
          (img.src.startsWith('data:image/svg+xml') || new URL(img.src).origin === location.origin),
      ),
    ).toBe(true);
  }
  const filter = (icon) => icon.evaluate((img) => getComputedStyle(img).filter);
  const dark = await filter(editorIcons.first());
  const frame = await filter(lock);
  await page.getByRole('switch', { name: 'Dark mode' }).click();
  expect(await filter(lock)).toBe(frame);
  expect(await filter(editorIcons.first())).not.toBe(dark);
});

test('loads both supplied logo variants and all dark-logo favicon assets', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const logo = page.getByRole('img', { name: 'Predesign.md logo' });
  const darkSource = await logo.getAttribute('src');
  expect(await logo.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
  await page.getByRole('switch', { name: 'Dark mode' }).click();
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
