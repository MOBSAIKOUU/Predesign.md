/** Exercises the editor's keyboard controls, bundled typefaces, and local persistence. */
import { expect, test } from '@playwright/test';
import { fontOptions } from '../src/design/fontOptions.js';

test('previews each family before selection and keeps the chosen font on the closed picker', async ({
  page,
}) => {
  await page.goto('/');
  const picker = page.getByRole('combobox', { name: 'Display typeface' });
  const title = page.locator('[data-preview-layout] h2');
  await picker.click();
  const options = picker.getByRole('option');
  await expect(options).toHaveCount(Object.keys(fontOptions).length);
  for (const { label, family, group } of Object.values(fontOptions)) {
    const option = page.getByRole('option', { name: label, exact: true });
    const rendered = await option.evaluate((el) => getComputedStyle(el).fontFamily);
    expect(rendered.replaceAll('"', ''), label).toBe(family.replaceAll('"', ''));
    if (group.startsWith('Bundled')) {
      const loaded = await option.evaluate(async (el) => {
        await document.fonts.ready;
        const style = getComputedStyle(el);
        return document.fonts.check(
          `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
          el.textContent,
        );
      });
      expect(loaded, label).toBe(true);
    }
  }
  await page.getByRole('option', { name: 'Playfair Display' }).hover();
  await expect(title).toHaveCSS('font-family', /Inter Variable/);
  await page.keyboard.press('Escape');
  await expect(picker).toHaveCSS('font-family', /Inter Variable/);
  await picker.click();
  await page.getByRole('option', { name: 'JetBrains Mono' }).click();
  await expect(picker).toHaveCSS('font-family', /JetBrains Mono Variable/);
  await expect(title).toHaveCSS('font-family', /JetBrains Mono Variable/);
});

test('offers styled font choices on phones without customizable select menus', async ({ page }) => {
  await page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = (...args) => !args.join(' ').includes('base-select') && supports(...args);
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const picker = page.getByRole('button', { name: /Display typeface/ });
  await picker.click();
  const option = page.getByRole('button', { name: 'Playfair Display', exact: true });
  await expect(option).toHaveCSS('font-family', /Playfair Display Variable/);
  await option.press('Escape');
  await expect(picker).toBeFocused();
  await expect(picker).toHaveText('Inter');
  await picker.click();
  await option.click();
  await expect(option).toBeHidden();
  await expect(picker).toHaveCSS('font-family', /Playfair Display Variable/);
  await expect(page.locator('[data-preview-layout] h2')).toHaveCSS(
    'font-family',
    /Playfair Display Variable/,
  );
});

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
