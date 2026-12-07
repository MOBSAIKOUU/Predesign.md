/** Verifies all family styles, independent motion playback, persistence, and reduced-motion behavior in the built app. */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { templateCatalog } from '../src/templates/templateCatalog';
import { getLayoutRecipe } from '../src/design/layouts/layoutCatalog';
import { getPresetsForTemplate } from '../src/design/presets/presetCatalog';

async function downloadBrief(page) {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download/ }).click();
  return readFileSync(await (await download).path(), 'utf8');
}

test('offers seventy structural designs with real navigation geometry and all editable regions', async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const template of templateCatalog) {
    if (template.id !== 'dashboard') {
      await page.getByRole('button', { name: 'Choose starting layout' }).click();
      await page.getByRole('radio', { name: template.label, exact: true }).check();
    }
    const editableIds = () =>
      page
        .locator('[data-preview-element]')
        .evaluateAll((elements) => elements.map((element) => element.dataset.elementId));
    const structure = await editableIds();
    await page.getByRole('button', { name: 'Browse style presets' }).click();
    const browser = page.getByRole('group', { name: 'Style presets', exact: true });
    await expect(browser.getByRole('button')).toHaveCount(10);
    for (const preset of getPresetsForTemplate(template.id)) {
      const choice = browser.getByRole('button', { name: `Use ${preset.name} style` });
      await choice.click();
      await expect(choice).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('[data-style-preset]')).toHaveAttribute(
        'data-style-preset',
        preset.id,
      );
      await expect(page.locator('[data-motion-intensity]')).toHaveAttribute(
        'data-motion-intensity',
        'off',
      );
      expect((await editableIds()).sort()).toEqual([...structure].sort());
      const recipe = getLayoutRecipe(template.id, preset.designStyleId);
      const root = page.locator('[data-design-root]');
      await expect(root).toHaveAttribute('data-layout-style', preset.designStyleId);
      await expect(root).toHaveAttribute('data-composition', recipe.composition);
      const bounds = await root.evaluate((element) => {
        const rect = (node) => {
          const box = node.getBoundingClientRect();
          return {
            x: box.x,
            y: box.y,
            right: box.right,
            bottom: box.bottom,
            width: box.width,
            height: box.height,
          };
        };
        return {
          root: rect(element),
          nav: rect(element.querySelector('[data-design-navigation]')),
          main: rect(element.querySelector('[data-design-main]')),
          overflow: element.scrollWidth - element.clientWidth,
        };
      });
      expect(bounds.overflow, preset.id + ' overflow').toBeLessThanOrEqual(1);
      expect(bounds.nav.height, preset.id + ' visible navigation').toBeGreaterThan(5);
      expect(bounds.main.width, preset.id + ' visible main').toBeGreaterThan(50);
      if (recipe.navigation.includes('left'))
        expect(bounds.nav.right, preset.id).toBeLessThanOrEqual(bounds.main.x + 1);
      else if (recipe.navigation === 'right')
        expect(bounds.main.right, preset.id).toBeLessThanOrEqual(bounds.nav.x + 1);
      else if (recipe.navigation.includes('bottom'))
        expect(bounds.main.bottom, preset.id).toBeLessThanOrEqual(bounds.nav.y + 1);
      else expect(bounds.nav.bottom, preset.id).toBeLessThanOrEqual(bounds.main.y + 1);
    }
  }
});

test('plays, pauses, resumes, and replays content without remounting the frame or changing the brief', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Browse style presets' }).click();
  const preset = getPresetsForTemplate('dashboard')[0];
  await page.getByRole('button', { name: `Use ${preset.name} style` }).click();
  await page.keyboard.press('Escape');
  await page.getByRole('combobox', { name: 'Motion effect' }).selectOption('stagger');
  await page.getByRole('combobox', { name: 'Preview zoom', exact: true }).selectOption('1.25');
  await page.getByLabel('macOS preview frame').evaluate((frame) => {
    window.originalPresetFrame = frame;
  });
  const beforePlayback = await downloadBrief(page);
  const surface = page.locator('[data-motion-intensity]');
  const entranceStates = () =>
    surface.evaluate((element) =>
      element
        .getAnimations({ subtree: true })
        .filter((animation) => animation.constructor.name === 'Animation')
        .map((animation) => animation.playState),
    );
  await page.getByRole('button', { name: 'Replay preview motion' }).click();
  await page.getByRole('button', { name: 'Pause preview motion' }).click();
  await expect.poll(entranceStates).toEqual(expect.arrayContaining(['paused']));
  expect((await entranceStates()).every((state) => state === 'paused')).toBe(true);
  await page.locator('[data-element-id="dashboard-table"]').focus();
  expect(
    await surface.evaluate((element) =>
      element
        .getAnimations({ subtree: true })
        .some((animation) => animation.effect.target.contains(document.activeElement)),
    ),
  ).toBe(false);
  await page.getByRole('button', { name: 'Resume preview motion' }).click();
  await expect.poll(entranceStates).toEqual(expect.arrayContaining(['running']));
  await expect(page.getByRole('combobox', { name: 'Preview zoom', exact: true })).toHaveValue(
    '1.25',
  );
  expect(
    await page
      .getByLabel('macOS preview frame')
      .evaluate((frame) => frame === window.originalPresetFrame),
  ).toBe(true);
  expect(await downloadBrief(page)).toBe(beforePlayback);
  await page.reload();
  await expect(surface).toHaveAttribute('data-style-preset', preset.id);
  await expect(surface).toHaveAttribute('data-motion-intensity', 'subtle');
  await expect(surface).toHaveAttribute('data-motion-profile', 'stagger');
  await expect(page.getByRole('combobox', { name: 'Motion effect' })).toHaveValue('stagger');
});

test('keeps narrow preset editing usable and stops active motion when the OS requests less', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Browse style presets' }).click();
  const presets = getPresetsForTemplate('dashboard');
  await page.getByRole('button', { name: `Use ${presets[9].name} style` }).click();
  await page.keyboard.press('Escape');
  await page.getByRole('combobox', { name: 'Motion effect' }).selectOption('stagger');
  await page.getByRole('button', { name: 'Replay preview motion' }).click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.getByRole('button', { name: 'Replay preview motion' })).toBeDisabled();
  await expect
    .poll(() =>
      page
        .locator('[data-motion-intensity]')
        .evaluate((element) => element.getAnimations({ subtree: true }).length),
    )
    .toBe(0);
  await page.getByRole('combobox', { name: 'Typeface' }).selectOption('courier');
  await expect(page.getByRole('button', { name: 'Browse style presets' })).toContainText(
    presets[9].name,
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await downloadBrief(page)).toContain('Courier New');
});

test('keeps all seventy designs inside a narrow content frame', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const template of templateCatalog) {
    if (template.id !== 'dashboard') {
      await page.getByRole('button', { name: 'Choose starting layout' }).click();
      await page.getByRole('radio', { name: template.label, exact: true }).check();
    }
    await page.getByRole('button', { name: 'Browse style presets' }).click();
    for (const preset of getPresetsForTemplate(template.id)) {
      await page
        .getByRole('button', { name: 'Use ' + preset.name + ' style', exact: true })
        .click();
      const result = await page.locator('[data-design-root]').evaluate((root) => {
        const nav = root.querySelector('[data-design-navigation]').getBoundingClientRect();
        const main = root.querySelector('[data-design-main]').getBoundingClientRect();
        return {
          overflow: root.scrollWidth - root.clientWidth,
          navBottom: nav.bottom,
          navTop: nav.top,
          mainTop: main.top,
          mainBottom: main.bottom,
        };
      });
      expect(result.overflow, preset.id).toBeLessThanOrEqual(1);
      const recipe = getLayoutRecipe(template.id, preset.designStyleId);
      if (recipe.navigation.includes('bottom'))
        expect(result.mainBottom, preset.id).toBeLessThanOrEqual(result.navTop + 1);
      else expect(result.navBottom, preset.id).toBeLessThanOrEqual(result.mainTop + 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
  }
});

test('keeps action overrides, density and shadow controls effective in every family', async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const template of templateCatalog) {
    if (template.id !== 'dashboard') {
      await page.getByRole('button', { name: 'Choose starting layout' }).click();
      await page.getByRole('radio', { name: template.label, exact: true }).check();
    }
    const preset = getPresetsForTemplate(template.id).find(
      (entry) => entry.designStyleId === 'neumorphism',
    );
    await page.getByRole('button', { name: 'Browse style presets' }).click();
    await page.getByRole('button', { name: 'Use ' + preset.name + ' style', exact: true }).click();
    await page.keyboard.press('Escape');
    const root = page.locator('[data-design-root]');
    const padding = () =>
      root.evaluate((element) =>
        [element, ...element.querySelectorAll('*')].map((node) =>
          Number.parseFloat(getComputedStyle(node).paddingTop),
        ),
      );
    const comfortablePadding = await padding();
    await page.getByRole('combobox', { name: 'Density', exact: true }).selectOption('compact');
    const compactPadding = await padding();
    expect(
      compactPadding.some((value, index) => value < comfortablePadding[index]),
      template.id,
    ).toBe(true);
    await page.getByRole('combobox', { name: 'Shadow', exact: true }).selectOption('none');
    expect(
      await root.evaluate(
        (element) =>
          [element, ...element.querySelectorAll('*')].filter(
            (node) => getComputedStyle(node).boxShadow !== 'none',
          ).length,
      ),
      template.id,
    ).toBe(0);
    const action = root.locator('[data-design-action]');
    await action.locator('[data-preview-element]').click();
    await page.getByRole('textbox', { name: 'Element accent hex', exact: true }).fill('#c9314e');
    await page.getByRole('textbox', { name: 'Element accent hex', exact: true }).press('Enter');
    await expect(action).toHaveCSS('background-color', 'rgb(201, 49, 78)');
    await expect(page.locator('[data-style-preset]')).toHaveAttribute(
      'data-style-preset',
      preset.id,
    );
  }
});

test('isolates dashboard table colors from summary-card overrides', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const preset = getPresetsForTemplate('dashboard')[1];
  await page.getByRole('button', { name: 'Browse style presets' }).click();
  await page.getByRole('button', { name: 'Use ' + preset.name + ' style', exact: true }).click();
  await page.keyboard.press('Escape');
  const table = page.locator('[data-element-id="dashboard-table"]').locator('..');
  const colors = () =>
    table.evaluate((element) => ({
      background: getComputedStyle(element).backgroundColor,
      color: getComputedStyle(element).color,
      accent: getComputedStyle(element).getPropertyValue('--preview-accent').trim(),
    }));
  const original = await colors();
  await page
    .getByRole('button', { name: 'Edit Summary cards', exact: true })
    .click({ position: { x: 8, y: 8 } });
  for (const [label, value] of [
    ['Element surface hex', '#102030'],
    ['Element text hex', '#ffffff'],
    ['Element accent hex', '#ff0000'],
  ]) {
    await page.getByRole('textbox', { name: label, exact: true }).fill(value);
    await page.getByRole('textbox', { name: label, exact: true }).press('Enter');
  }
  expect(await colors()).toEqual(original);
});

test('changes density for the mobile recipes with custom panel padding', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Choose starting layout' }).click();
  await page.getByRole('radio', { name: 'Mobile app', exact: true }).check();
  for (const styleId of ['flat', 'technical', 'rounded', 'studio']) {
    const preset = getPresetsForTemplate('mobile').find((entry) => entry.designStyleId === styleId);
    await page.getByRole('button', { name: 'Browse style presets' }).click();
    await page.getByRole('button', { name: 'Use ' + preset.name + ' style', exact: true }).click();
    await page.keyboard.press('Escape');
    const padding = () =>
      page
        .locator('[data-design-surface]')
        .evaluateAll((elements) =>
          elements.map((element) => Number.parseFloat(getComputedStyle(element).paddingTop)),
        );
    await page.getByRole('combobox', { name: 'Density', exact: true }).selectOption('comfortable');
    const before = await padding();
    await page.getByRole('combobox', { name: 'Density', exact: true }).selectOption('compact');
    const after = await padding();
    expect(
      after.every((value, index) => value < before[index]),
      styleId,
    ).toBe(true);
  }
});
