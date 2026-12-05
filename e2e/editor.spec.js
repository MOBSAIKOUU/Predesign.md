/** Verifies complete browser workflows against the built static site, including selection, persistence, framing, and Markdown downloads. */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

async function chooseLayout(page, label) {
  await page.getByRole('button', { name: 'Choose starting layout' }).click();
  await page.getByRole('radio', { name: label, exact: true }).check();
}

test('supports keyboard layout selection and dismisses the radio dropdown predictably', async ({
  page,
}) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Choose starting layout' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('radio', { name: 'Management dashboard', exact: true }),
  ).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(trigger).toHaveText('Web platform');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole('heading', { name: 'Look & feel' }).click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

for (const width of [1440, 390]) {
  test(`reveals the bottom section on repeated preview selection at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const previewElement = page.getByRole('button', { name: 'Edit Page heading' });
    const controls = page.getByRole('region', { name: 'Selected element' });
    await previewElement.click();
    await expect(controls).toBeFocused();
    await expect(controls.getByText('03', { exact: true })).toBeVisible();
    expect(
      await controls.evaluate((element) =>
        Boolean(
          document
            .getElementById('system-heading')
            .closest('section')
            .compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      ),
    ).toBe(true);
    await page.getByRole('button', { name: 'Choose starting layout' }).scrollIntoViewIfNeeded();
    await previewElement.click();
    await expect(controls).toBeFocused();
    await expect(page.getByRole('textbox', { name: 'Heading', exact: true })).toBeInViewport();
    await page.getByRole('tab', { name: /Guidance/ }).click();
    await previewElement.click();
    await expect(controls).toBeFocused();
    await expect(page.getByRole('textbox', { name: 'Heading', exact: true })).toBeInViewport();
    await page.screenshot({ path: `test-results/bottom-controls-${width}.png`, fullPage: true });
  });
}

test('exports selected community guidance with credits and working local license notices', async ({
  page,
  request,
}) => {
  await page.goto('/');
  await page.getByRole('tab', { name: /Guidance/ }).click();
  await page.getByRole('checkbox', { name: 'UI design review', exact: true }).click();
  await page.getByRole('checkbox', { name: 'Design system implementation', exact: true }).click();
  for (const [license, text] of [
    ['MIT', 'Copyright (c) 2026 VoltAgent'],
    ['CC BY 4.0', 'Attribution 4.0 International'],
  ]) {
    const href = await page.getByRole('link', { name: license, exact: true }).getAttribute('href');
    const response = await request.get(href);
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain(text);
  }
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download/ }).click();
  const markdown = readFileSync(await (await downloadPromise).path(), 'utf8');
  expect(markdown).toContain('Damir Sokolovsky');
  expect(markdown).toContain('Copyright (c) 2026 VoltAgent');
  expect(markdown).toContain('https://creativecommons.org/licenses/by/4.0/');
  expect(markdown).toContain('Changes:');
  expect(markdown).not.toContain('### Component architecture');
  await page.screenshot({ path: 'test-results/community-guidance.png', fullPage: true });
});

for (const name of ['Sky', 'Peach']) {
  test(`keeps small accent captions and filled button labels readable with ${name}`, async ({
    page,
  }) => {
    await page.goto('/');
    await chooseLayout(page, 'Landing page');
    await page.getByRole('button', { name: 'Dismiss message' }).click();
    await page.getByRole('button', { name: /Browse palettes/ }).click();
    await page.getByRole('button', { name: `Use ${name} palette` }).click();
    const ratios = await page.getByLabel('macOS preview frame').evaluate((frame) => {
      function luminance(rgb) {
        const channels = rgb
          .match(/\d+/g)
          .slice(0, 3)
          .map(Number)
          .map((value) => value / 255)
          .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
        return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
      }
      function contrast(foreground, background) {
        const first = luminance(foreground);
        const second = luminance(background);
        return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
      }
      const button = getComputedStyle(
        frame.querySelector('[data-element-id="landing-primary-button"]'),
      );
      const caption = frame.querySelector('[data-element-id="landing-content"] small');
      return {
        button: contrast(button.color, button.backgroundColor),
        caption: contrast(
          getComputedStyle(caption).color,
          getComputedStyle(caption.closest('article')).backgroundColor,
        ),
      };
    });
    expect(ratios.button).toBeGreaterThanOrEqual(4.5);
    expect(ratios.caption).toBeGreaterThanOrEqual(4.5);
  });
}

for (const [label, id, heading] of [
  ['Landing page', 'landing', 'Product launch'],
  ['Storefront', 'storefront', 'Summer collection'],
  ['Portfolio', 'portfolio', 'Sam Rivera'],
  ['Editorial', 'editorial', 'Weekly notes'],
]) {
  test(`edits, restores, and exports the additional ${label} layout`, async ({ page }) => {
    await page.goto('/');
    await chooseLayout(page, label);
    await expect(page.getByRole('button', { name: 'Choose starting layout' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await page.getByRole('button', { name: 'Dismiss message' }).click();
    await page.getByRole('button', { name: 'Edit Page heading' }).click();
    await page.getByRole('textbox', { name: 'Heading', exact: true }).fill(heading);
    await page.getByRole('button', { name: 'Edit Content cards' }).click();
    await page.getByRole('textbox', { name: 'Item 1', exact: true }).fill('Custom item');
    await expect(page.getByRole('heading', { name: 'Custom item', exact: true })).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            JSON.parse(localStorage.getItem('predesign.current-design') ?? '{}').elementSettings,
        ),
      )
      .toHaveProperty(`${id}-content`);
    await page.reload();
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Custom item', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Choose starting layout' })).toHaveText(label);
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Download/ }).click();
    const markdown = readFileSync(await (await downloadPromise).path(), 'utf8');
    expect(markdown).toContain(heading);
    expect(markdown).toContain('Custom item');
    expect(markdown).toContain(`Template: ${id}, version 1`);
    await page.screenshot({ path: `test-results/${id}-template.png`, fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}

test('browses all palettes together on a narrow screen and restores all selected colors', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Choose starting layout' }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
  await page.getByRole('button', { name: 'Choose starting layout' }).click();
  await page.getByRole('button', { name: /Browse palettes/ }).click();
  await page.getByRole('button', { name: 'Use Midnight palette' }).click();
  await page.getByRole('button', { name: 'Use Lilac night palette' }).click();
  await expect(page.getByRole('button', { name: 'Use Lilac night palette' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
  await page.screenshot({ path: 'test-results/narrow-palettes.png', fullPage: true });
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('predesign.current-design') ?? '{}').systemStyles
            ?.backgroundColor,
      ),
    )
    .toBe('#211b32');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Browse palettes' })).toContainText('Lilac night');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download/ }).click();
  const markdown = readFileSync(await (await downloadPromise).path(), 'utf8');
  for (const color of ['#c4b5fd', '#211b32', '#302740', '#faf5ff', '#c9badb', '#5f4c75'])
    expect(markdown).toContain(color);
});

test('loads every bundled typeface from the static site and exports the selected font name', async ({
  page,
}) => {
  const failedRequests = [];
  page.on('requestfailed', (request) => failedRequests.push(request.url()));
  await page.goto('/');
  for (const [id, family] of [
    ['inter', 'Inter Variable'],
    ['roboto', 'Roboto Variable'],
    ['open-sans', 'Open Sans Variable'],
    ['lato', 'Lato'],
    ['montserrat', 'Montserrat Variable'],
    ['poppins', 'Poppins'],
    ['merriweather', 'Merriweather Variable'],
    ['playfair-display', 'Playfair Display Variable'],
    ['jetbrains-mono', 'JetBrains Mono Variable'],
  ]) {
    await page.getByRole('combobox', { name: 'Typeface', exact: true }).selectOption(id);
    await expect
      .poll(() =>
        page.evaluate(async (fontFamily) => {
          await document.fonts.ready;
          return Array.from(document.fonts).some(
            (font) => font.family.replaceAll('"', '') === fontFamily && font.status === 'loaded',
          );
        }, family),
      )
      .toBe(true);
  }
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download/ }).click();
  expect(readFileSync(await (await downloadPromise).path(), 'utf8')).toContain('JetBrains Mono');
  expect(failedRequests).toEqual([]);
});

test('edits, restores, and downloads the same design without changing the editor palette', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByLabel('macOS preview frame')).toBeVisible();
  await page.screenshot({ path: 'test-results/desktop-workspace.png', fullPage: true });
  const interfaceBackground = await page
    .locator('body')
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  await page.getByRole('button', { name: 'Edit Page heading' }).click();
  await page.getByRole('textbox', { name: 'Heading', exact: true }).fill('Inventory overview');
  await expect(page.getByRole('heading', { name: 'Inventory overview' })).toBeVisible();
  await page.getByLabel('Accent hex', { exact: true }).fill('#9c6cff');
  await page.getByLabel('Accent hex', { exact: true }).press('Tab');
  await expect
    .poll(() =>
      page
        .getByLabel('macOS preview frame')
        .evaluate((element) =>
          getComputedStyle(element).getPropertyValue('--preview-accent').trim(),
        ),
    )
    .toBe('#9c6cff');
  expect(
    await page.locator('body').evaluate((element) => getComputedStyle(element).backgroundColor),
  ).toBe(interfaceBackground);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('predesign.current-design') ?? '{}').systemStyles
            ?.primaryColor,
      ),
    )
    .toBe('#9c6cff');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Inventory overview' })).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download/ }).click();
  const download = await downloadPromise;
  const markdown = readFileSync(await download.path(), 'utf8');
  expect(download.suggestedFilename()).toBe('predesign-dashboard.md');
  expect(markdown).toContain('Inventory overview');
  expect(markdown).toContain('#9c6cff');
  expect(markdown).toContain('System-wide design defaults');
  expect(errors).toEqual([]);
});

test('uses the iOS frame and selects a nested button without selecting its parent', async ({
  page,
}) => {
  await page.goto('/');
  await chooseLayout(page, 'Mobile app');
  await expect(page.getByLabel('iOS preview frame')).toBeVisible();
  await page.getByRole('button', { name: 'Dismiss message' }).click();
  await page.screenshot({ path: 'test-results/mobile-template.png', fullPage: true });
  await page.getByRole('button', { name: 'Edit Primary button' }).click();
  await expect(page.getByRole('button', { name: 'Edit Primary button' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('button', { name: 'Edit Summary card' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await page.getByRole('textbox', { name: 'Label', exact: true }).fill('Start your day');
  await expect(page.getByRole('button', { name: 'Edit Primary button' })).toContainText(
    'Start your day',
  );
});

test('keeps a narrow workspace within its viewport and supports mobile framing', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);
  await chooseLayout(page, 'Mobile app');
  await expect(page.getByLabel('iOS preview frame')).toBeVisible();
  await page.getByRole('button', { name: 'Dismiss message' }).click();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);
  await page.screenshot({ path: 'test-results/narrow-workspace.png', fullPage: true });
});

test('supports keyboard selection and preserves all fixed sections', async ({ page }) => {
  await page.goto('/');
  const heading = page.getByRole('button', { name: 'Edit Page heading' });
  await heading.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('textbox', { name: 'Heading', exact: true })).toBeVisible();
  for (const label of [
    'Edit Sidebar',
    'Edit Top navigation',
    'Edit Summary cards',
    'Edit Projects table',
  ]) {
    await expect(page.getByRole('button', { name: label, exact: true })).toBeVisible();
  }
});

test('renders and edits the web platform within its fixed desktop structure', async ({ page }) => {
  await page.goto('/');
  await chooseLayout(page, 'Web platform');
  await page.getByRole('button', { name: 'Dismiss message' }).click();
  await expect(page.getByLabel('macOS preview frame')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Collections', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Edit Collection cards' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Edit Recent activity' })).toBeVisible();
  await page.screenshot({ path: 'test-results/platform-template.png', fullPage: true });
  await page.getByRole('button', { name: 'Edit Page heading' }).click();
  await page
    .getByRole('textbox', { name: 'Heading', exact: true })
    .fill('A shared creative space.');
  await expect(page.getByRole('heading', { name: 'A shared creative space.' })).toBeVisible();
});

test('leaves a corrupt saved document untouched until a real edit', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('predesign.current-design', '{broken JSON'));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible();
  await expect(page.getByText(/Your saved design could not be restored/)).toBeVisible();
  await page.getByRole('button', { name: 'Edit Page heading' }).click();
  expect(await page.evaluate(() => localStorage.getItem('predesign.current-design'))).toBe(
    '{broken JSON',
  );
});

test('continues editing and exporting when browser storage is unavailable', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage blocked', 'SecurityError');
      },
    }),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Edit Page heading' }).click();
  await page.getByRole('textbox', { name: 'Heading', exact: true }).fill('Still designing');
  await expect(page.getByRole('heading', { name: 'Still designing' })).toBeVisible();
  await expect(page.getByText('Local saving unavailable')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download/ }).click();
  const markdown = readFileSync(await (await downloadPromise).path(), 'utf8');
  expect(markdown).toContain('Still designing');
});

test('exports selected guidance and removes incompatible packs on a template change', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('tab', { name: /Guidance/ }).click();
  await page.getByRole('checkbox', { name: 'Typography & design tokens' }).click();
  await page.getByRole('checkbox', { name: 'Data tables & dashboards' }).click();
  await page.getByRole('tab', { name: 'Design', exact: true }).click();
  await chooseLayout(page, 'Mobile app');
  await page.getByRole('tab', { name: /Guidance/ }).click();
  await expect(page.getByRole('checkbox', { name: 'Typography & design tokens' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await expect(page.getByRole('checkbox', { name: 'Data tables & dashboards' })).toHaveCount(0);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download/ }).click();
  const markdown = readFileSync(await (await downloadPromise).path(), 'utf8');
  expect(markdown).toContain('### Typography & design tokens');
  expect(markdown).not.toContain('### Data tables & dashboards');
});

test('applies element surface overrides to the metric cards themselves', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Edit Summary cards' }).click();
  await page.getByLabel('Element surface hex', { exact: true }).fill('#ddeeff');
  await page.getByLabel('Element surface hex', { exact: true }).press('Tab');
  const cardColor = await page
    .getByText('Total revenue', { exact: true })
    .evaluate((element) => getComputedStyle(element.parentElement).backgroundColor);
  expect(cardColor).toBe('rgb(221, 238, 255)');
});

test('applies element text overrides to explicitly styled navigation text', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Edit Top navigation' }).click();
  await page.getByLabel('Element text hex', { exact: true }).fill('#884422');
  await page.getByLabel('Element text hex', { exact: true }).press('Tab');
  await expect(page.locator('[data-element-id="dashboard-header"] strong')).toHaveCSS(
    'color',
    'rgb(136, 68, 34)',
  );
});

test('keeps a filled button readable after an element-only accent change', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Edit Primary button' });
  await button.click();
  await page.getByLabel('Element accent hex', { exact: true }).fill('#ffffff');
  await page.getByLabel('Element accent hex', { exact: true }).press('Tab');
  await expect(button).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(button).toHaveCSS('color', 'rgb(23, 23, 23)');
});

test('renders authored description line breaks rather than collapsing them', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Edit Page heading' }).click();
  const description = page.locator('[data-element-id="dashboard-title"] p');
  const initialHeight = await description.evaluate(
    (element) => element.getBoundingClientRect().height,
  );
  await page
    .getByRole('textbox', { name: 'Description', exact: true })
    .fill('First line\nSecond line');
  expect(
    await description.evaluate((element) => element.getBoundingClientRect().height),
  ).toBeGreaterThan(initialHeight * 1.8);
});
