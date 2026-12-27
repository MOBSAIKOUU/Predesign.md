/** Exercises actual file downloads and their difference between style edits and viewing changes. */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

async function downloadBrief(page) {
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: /download/i }).click();
  const download = await pending;
  return {
    filename: download.suggestedFilename(),
    content: readFileSync(await download.path(), 'utf8'),
  };
}

test('downloads a reusable style brief without preview text or geometry', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Bento' }).check();
  const initial = await downloadBrief(page);
  expect(initial.filename).toBe('predesign-bento.md');
  expect(initial.content).toContain('mixed-span grid');
  await page.getByRole('textbox', { name: 'Preview title' }).fill('Private launch title');
  await page.getByRole('combobox', { name: 'Preview layout' }).selectOption('mobile');
  await page.getByRole('combobox', { name: 'Preview zoom' }).selectOption('1.5');
  await page.getByText('Advanced appearance', { exact: true }).click();
  await page.getByRole('combobox', { name: 'Motion effect' }).selectOption('slide');
  expect(await downloadBrief(page)).toEqual(initial);

  await page.getByRole('combobox', { name: 'Shadow' }).selectOption('none');
  await page.getByRole('slider', { name: 'Corner radius' }).press('End');
  await page.getByRole('checkbox', { name: 'Smooth squircle corners' }).check();
  await page.getByRole('checkbox', { name: 'Use Tonticons icons' }).check();
  await page.getByRole('combobox', { name: 'Display typeface' }).selectOption('merriweather');
  await page.getByRole('combobox', { name: 'Density' }).selectOption('compact');
  await page.getByRole('textbox', { name: 'Accent hex' }).fill('#123456');
  await page.getByRole('textbox', { name: 'Accent hex' }).press('Enter');
  const updated = await downloadBrief(page);
  expect(updated.content).toContain('Merriweather');
  expect(updated.content).toContain('| Accent | #123456 |');
  expect(updated.content).toContain('| Text on accent | #ffffff |');
  expect(updated.content).toContain('12px between groups');
  expect(updated.content).toContain('--radius-surface: 24px;');
  expect(updated.content).toContain('--corner-shape: squircle;');
  expect(updated.content).toContain('**Smooth squircle corners:**');
  expect(updated.content).toContain('## Icons');
  expect(updated.content).toContain('npm install tonticons-react');
  expect(updated.content).toContain('flat with no drop shadows');
  expect(updated.content).not.toMatch(/Private launch title|guidance packs|macOS|iOS/i);
});

test('downloaded type, spacing and color assignments match the rendered preview', async ({
  page,
}) => {
  await page.goto('/');
  const layout = page.getByRole('combobox', { name: 'Preview layout' });
  const preview = page.locator('[data-preview-layout]');
  for (const name of ['Minimalism', 'Editorial', 'Utilitarian', 'Neobrutalism', 'Bento']) {
    await layout.selectOption('dashboard');
    await page.getByRole('radio', { name, exact: true }).check();
    const { content } = await downloadBrief(page);
    const wide = await preview.evaluate((root) => {
      const css = getComputedStyle(root);
      const heading = root.querySelector('h2');
      const title = getComputedStyle(heading);
      const primary = heading.nextElementSibling.lastElementChild.firstElementChild;
      const context = document.createElement('canvas').getContext('2d');
      function hex(color) {
        context.fillStyle = color;
        return context.fillStyle;
      }
      return {
        bodyFont: css.fontFamily,
        bodySize: css.fontSize,
        titleFont: title.fontFamily,
        titleSize: title.fontSize,
        weight: title.fontWeight,
        gap: getComputedStyle(root.lastElementChild).gap,
        colors: {
          Background: hex(css.backgroundColor),
          Text: hex(title.color),
          Accent: hex(getComputedStyle(primary).backgroundColor),
          Border: css.getPropertyValue('--preview-border').trim(),
          Surface: css.getPropertyValue('--preview-surface').trim(),
          'Secondary text': css.getPropertyValue('--preview-muted').trim(),
        },
      };
    });
    for (const [role, value] of Object.entries(wide.colors)) {
      expect(content, name).toContain(`| ${role} | ${value} |`);
    }
    expect(content, name).toContain(wide.titleFont);
    expect(content, name).toContain(wide.bodyFont);
    expect(content, name).toContain(wide.bodySize);
    expect(content, name).toContain(`weight ${wide.weight}`);
    expect(content, name).toContain(`${wide.gap} between groups`);
    await layout.selectOption('mobile');
    const narrow = await preview.locator('h2').evaluate((el) => getComputedStyle(el).fontSize);
    const lead = content.match(/^- .*lead heading.*$/im)?.[0];
    expect(lead, name).toContain(wide.titleSize);
    expect(lead, name).toContain(narrow);
  }
});
