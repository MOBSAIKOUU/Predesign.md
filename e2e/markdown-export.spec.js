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
  expect(await downloadBrief(page)).toEqual(initial);

  await page.getByRole('combobox', { name: 'Display typeface' }).selectOption('merriweather');
  await page.getByText('Advanced appearance', { exact: true }).click();
  await page.getByRole('textbox', { name: 'Accent hex' }).fill('#123456');
  await page.getByRole('textbox', { name: 'Accent hex' }).press('Enter');
  const updated = await downloadBrief(page);
  expect(updated.content).toContain('Merriweather');
  expect(updated.content).toContain('| Accent | #123456 |');
  expect(updated.content).not.toMatch(/Private launch title|guidance packs|macOS|iOS/i);
});
