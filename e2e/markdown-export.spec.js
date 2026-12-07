/** Checks downloaded agent instructions against authored content and live appearance values. */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { getPresetsForTemplate } from '../src/design/presets/presetCatalog';

async function downloadBrief(page) {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download/ }).click();
  return readFileSync(await (await download).path(), 'utf8');
}

test('downloads selected geometry, customized tokens, and resolved authored sample titles', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Choose starting layout' }).click();
  await page.getByRole('radio', { name: 'Portfolio', exact: true }).check();
  const preset = getPresetsForTemplate('portfolio').find(
    (entry) => entry.designStyleId === 'glass',
  );
  await page.getByRole('button', { name: 'Browse style presets' }).click();
  await page.getByRole('button', { name: `Use ${preset.name} style`, exact: true }).click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Edit Content cards', exact: true }).click();
  await page.getByRole('textbox', { name: 'Item 1', exact: true }).fill('Client atlas');
  await page.getByRole('combobox', { name: 'Typeface', exact: true }).selectOption('courier');
  await page.getByRole('combobox', { name: 'Density', exact: true }).selectOption('compact');
  await page.getByRole('combobox', { name: 'Shadow', exact: true }).selectOption('none');
  const tokens = await page.locator('[data-design-style]').evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      foreground: style.getPropertyValue('--preview-accent-text').trim(),
      padding: style.getPropertyValue('--preview-card-padding').trim(),
    };
  });
  const markdown = await downloadBrief(page);
  expect(markdown).toContain('Recipe: portfolio-glass');
  expect(markdown).toContain('Navigation: floating-top');
  expect(markdown).toContain('72%');
  expect(markdown).toContain('blur(16px)');
  expect(markdown).toContain('"title": "Client atlas"');
  expect(markdown).not.toContain('"title": "Item 1"');
  expect(markdown).toContain(`| Accent foreground | ${tokens.foreground} |`);
  expect(markdown).toContain(`| Base card padding | ${tokens.padding} |`);
  expect(markdown).toContain('| Content panels | Shadow | none |');
  expect(markdown).toContain('Courier New');
  expect(markdown).toContain('## Instruction priority');
  expect(markdown).toContain('## Implementation and code readability');
  expect(markdown).toContain('## Acceptance checks');
  expect(markdown).not.toContain('## Fixed page structure');
});

test('keeps default-layout action caps and compact spacing in the downloaded brief', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('slider', { name: 'Corner radius', exact: true }).focus();
  await page.keyboard.press('End');
  await page.getByRole('combobox', { name: 'Density', exact: true }).selectOption('compact');
  const action = page.getByRole('button', { name: 'Edit Primary button', exact: true });
  await expect(action).toHaveCSS('border-radius', '6px');
  const markdown = await downloadBrief(page);
  expect(markdown).toContain('## Fixed page structure');
  expect(markdown).toContain('Primary action radius: 6px');
  expect(markdown).toContain('| Corner Radius | 24px |');
  expect(markdown).toContain('| Base card padding | 10px |');
  expect(markdown).toContain('| Recipe padding adjustment | 0px |');
  expect(markdown).toContain('metric-card padding is fixed at 11px');
  expect(markdown).toContain('| Effect | Off |');
});
