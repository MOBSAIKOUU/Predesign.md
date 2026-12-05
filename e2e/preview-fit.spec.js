/** Checks full-frame visibility and editing after automatic fitting across layouts, viewport sizes, and content changes. */
import { expect, test } from '@playwright/test';

const layouts = [
  ['Management dashboard', 'macOS preview frame', 'Projects table'],
  ['Web platform', 'macOS preview frame', 'Recent activity'],
  ['Mobile app', 'iOS preview frame', 'Bottom navigation'],
  ['Landing page', 'macOS preview frame', 'Site footer'],
  ['Storefront', 'macOS preview frame', 'Site footer'],
  ['Portfolio', 'macOS preview frame', 'Site footer'],
  ['Editorial', 'macOS preview frame', 'Site footer'],
];

async function chooseLayout(page, label) {
  await page.getByRole('button', { name: 'Choose starting layout' }).click();
  await page.getByRole('radio', { name: label, exact: true }).check();
  const dismiss = page.getByRole('button', { name: 'Dismiss message' });
  if (await dismiss.isVisible()) await dismiss.click();
}

async function expectFullFrameInCanvas(page, frameLabel) {
  await expect
    .poll(async () =>
      page.getByLabel(frameLabel).evaluate((frame) => {
        const canvas =
          frame.closest('[aria-label="Preview canvas"]') ?? frame.parentElement.parentElement;
        const bounds = frame.getBoundingClientRect();
        const available = canvas.getBoundingClientRect();
        return (
          bounds.width > 0 &&
          bounds.height > 0 &&
          bounds.top >= available.top - 1 &&
          bounds.bottom <= available.bottom + 1 &&
          bounds.left >= available.left - 1 &&
          bounds.right <= available.right + 1
        );
      }),
    )
    .toBe(true);
  // Transformed bounds can produce fractional-pixel intersection ratios just below one.
  await expect(page.getByLabel(frameLabel)).toBeInViewport({ ratio: 0.999 });
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(
    true,
  );
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1024, height: 640 },
  { width: 844, height: 390 },
  { width: 390, height: 844 },
]) {
  test(`fits every complete frame and allows bottom-element editing at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    for (const [label, frame, lastElement] of layouts) {
      await chooseLayout(page, label);
      await expectFullFrameInCanvas(page, frame);
      await page.getByRole('button', { name: 'Edit ' + lastElement, exact: true }).click();
      await expect(page.getByRole('region', { name: 'Selected element' })).toBeFocused();
      await expectFullFrameInCanvas(page, frame);
    }
    await page.screenshot({
      path: `test-results/fit-preview-${viewport.width}x${viewport.height}.png`,
      fullPage: true,
    });
  });
}

test('refits after longer text, font changes, and viewport resizing without changing configured type size', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 640 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Edit Page heading' }).click();
  await page
    .getByRole('textbox', { name: 'Description', exact: true })
    .fill('Workspace progress and recent projects.\n'.repeat(9));
  await page.getByRole('combobox', { name: 'Typeface', exact: true }).selectOption('merriweather');
  await page.evaluate(() => document.fonts.ready);
  await expectFullFrameInCanvas(page, 'macOS preview frame');
  await page.setViewportSize({ width: 1200, height: 550 });
  await expectFullFrameInCanvas(page, 'macOS preview frame');
  await page.setViewportSize({ width: 390, height: 844 });
  await expectFullFrameInCanvas(page, 'macOS preview frame');
  expect(await page.getByRole('slider', { name: 'Base type size', exact: true }).inputValue()).toBe(
    '14',
  );
});

test('keeps an editable field fully visible inside the controls on a short narrow screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Edit Page heading' }).click();
  const heading = page.getByRole('textbox', { name: 'Heading', exact: true });
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toBeInViewport({ ratio: 0.999 });
  await heading.fill('Updated overview');
  await expect(page.getByRole('heading', { name: 'Updated overview', exact: true })).toBeVisible();
  await expectFullFrameInCanvas(page, 'macOS preview frame');
});
