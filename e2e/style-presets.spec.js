/** Checks every style and skeleton combination, plus playback and reduced motion. */
import { expect, test } from '@playwright/test';

const layouts = [
  'landing',
  'dashboard',
  'platform',
  'mobile',
  'storefront',
  'portfolio',
  'editorial',
];
const directions = ['Minimalism', 'Editorial', 'Utilitarian', 'Neobrutalism', 'Bento'];

test('keeps rules and text strokes fixed while changing component corners', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Preview layout' }).selectOption('dashboard');
  await page.getByText('Advanced appearance', { exact: true }).click();
  const radius = page.getByRole('slider', { name: 'Corner radius' });
  const preview = page.locator('[data-preview-layout]');
  const appearance = () =>
    preview.evaluate((element) => {
      const title = element.querySelector('h2');
      const [textLines, actions] = title.nextElementSibling.children;
      const rows = element.querySelector('[data-surface="rows"] > div > div');
      const rules = [
        ...element.querySelectorAll('[data-surface="stat"]'),
        ...textLines.children,
        ...rows.children,
      ];
      if (element.dataset.designStyle === 'minimalism') rules.push(actions.lastElementChild);
      return {
        rules: rules.map((rule) => {
          const css = getComputedStyle(rule);
          return [css.borderRadius, css.borderTopWidth, css.borderBottomWidth];
        }),
        control: getComputedStyle(actions.firstElementChild).borderRadius,
      };
    });

  for (const name of ['Minimalism', 'Editorial']) {
    await page.getByRole('radio', { name, exact: true }).check();
    await radius.press('Home');
    const square = await appearance();
    await radius.press('End');
    const rounded = await appearance();
    expect(rounded.rules, name).toEqual(square.rules);
    expect(rounded.control).toBe('10px');
    expect(square.control).toBe('0px');
  }
});

test('keeps the full title glyphs inside the preview text clip', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Preview zoom' }).selectOption('1');
  const title = page.getByRole('textbox', { name: 'Preview title' });
  const heading = page.getByRole('region', { name: 'Website preview' }).getByRole('heading');
  for (const name of directions) {
    await page.getByRole('radio', { name, exact: true }).check();
    for (const text of ['Jhay', '\u00c5Jhay']) {
      await title.fill(text);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await heading.evaluate((element) => {
        const font = getComputedStyle(element);
        const context = document.createElement('canvas').getContext('2d');
        context.font = font.fontWeight + ' ' + font.fontSize + ' ' + font.fontFamily;
        const ink = context.measureText(element.textContent);
        const marker = document.createElement('span');
        marker.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
        element.append(marker);
        const baseline = marker.getBoundingClientRect().top;
        const bounds = element.getBoundingClientRect();
        marker.remove();
        return Math.max(
          bounds.top - baseline + ink.actualBoundingBoxAscent,
          baseline + ink.actualBoundingBoxDescent - bounds.bottom,
        );
      });
      expect.soft(overflow, name + ' / ' + text).toBeLessThanOrEqual(1);
    }
  }
});

test('keeps skeleton regions separate and their placeholders inside at maximum type size', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const layout = page.getByRole('combobox', { name: 'Preview layout' });
  const preview = page.locator('[data-preview-layout]');
  await page.getByText('Advanced appearance', { exact: true }).click();
  await page.getByRole('textbox', { name: 'Preview title' }).fill('Long title '.repeat(44));
  for (const id of layouts) {
    await layout.selectOption(id);
    for (const name of directions) {
      await page.getByRole('radio', { name, exact: true }).check();
      await page.getByRole('slider', { name: 'Base type size' }).press('End');
      await page.getByRole('combobox', { name: 'Display typeface' }).selectOption('merriweather');
      await page.getByRole('combobox', { name: 'Density' }).selectOption('comfortable');
      await page.evaluate(() => document.fonts.ready);
      const issues = await preview.evaluate((skeleton) => {
        const regions = [...skeleton.querySelectorAll('[data-motion-region]')];
        const frame = skeleton.getBoundingClientRect();
        const describe = (region) =>
          region.dataset.surface ?? region.querySelector('h2')?.tagName ?? 'navigation';
        const issues = [];
        for (const [index, region] of regions.entries()) {
          const box = region.getBoundingClientRect();
          if (
            box.right > frame.right + 1 ||
            box.bottom > frame.bottom + 1 ||
            box.left < frame.left - 1 ||
            box.top < frame.top - 1
          ) {
            issues.push(describe(region) + ' exceeds the frame');
          }
          if (
            region.scrollHeight > region.clientHeight + 1 ||
            region.scrollWidth > region.clientWidth + 1
          ) {
            issues.push(describe(region) + ' clips its contents');
          }
          for (const neighbor of regions.slice(index + 1)) {
            const other = neighbor.getBoundingClientRect();
            const overlapWidth = Math.min(box.right, other.right) - Math.max(box.left, other.left);
            const overlapHeight = Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top);
            if (overlapWidth > 1 && overlapHeight > 1) {
              issues.push(describe(region) + ' overlaps ' + describe(neighbor));
            }
          }
        }
        for (const group of skeleton.querySelectorAll('[data-surface="rows"] > div')) {
          if (group.scrollHeight > group.clientHeight + 1) issues.push('row placeholders clip');
        }
        return issues;
      });
      expect.soft(issues, id + ' / ' + name).toEqual([]);
    }
  }
});

test('shows every style on every fixed skeleton with no editable or focusable parts', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const layout = page.getByRole('combobox', { name: 'Preview layout' });
  const preview = page.locator('[data-preview-layout]');
  for (const id of layouts) {
    await layout.selectOption(id);
    for (const name of directions) {
      await page.getByRole('radio', { name, exact: true }).check();
      const bounds = await preview.evaluate((element) => ({
        width: element.offsetWidth,
        height: element.offsetHeight,
        horizontalOverflow: element.scrollWidth - element.clientWidth,
        verticalOverflow: element.scrollHeight - element.clientHeight,
      }));
      expect(bounds, id + ' ' + name).toEqual({
        width: id === 'mobile' ? 326 : 1040,
        height: id === 'mobile' ? 620 : 640,
        horizontalOverflow: 0,
        verticalOverflow: 0,
      });
      await expect(preview.getByRole('heading')).toHaveText('Project overview');
      await expect(preview.locator('button, a, input, [tabindex], [contenteditable]')).toHaveCount(
        0,
      );
    }
  }
});

test('plays motion on skeleton regions and cancels it for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.getByText('Advanced appearance', { exact: true }).click();
  const effect = page.getByRole('combobox', { name: 'Motion effect' });
  await effect.selectOption('stagger');
  const preview = page.locator('[data-preview-layout]');
  const animationStates = () =>
    preview.evaluate((element) =>
      element.getAnimations({ subtree: true }).map((animation) => animation.playState),
    );
  await page.getByRole('button', { name: 'Replay preview motion' }).click();
  await expect.poll(async () => (await animationStates()).length).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Pause preview motion' }).click();
  await expect(page.getByRole('button', { name: 'Resume preview motion' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('button', { name: 'Replay preview motion' }).click();
  await expect.poll(async () => (await animationStates()).length).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(animationStates).toEqual([]);
  await expect(page.getByRole('button', { name: 'Replay preview motion' })).toBeDisabled();
  await expect(effect).toHaveValue('stagger');
});
