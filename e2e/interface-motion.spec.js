/** Checks purposeful editor motion, reduced-motion support, and keyboard focus without involving template animations. */
import { expect, test } from '@playwright/test';

test('animates editor disclosures and feedback, and disables both for reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const themeToggle = page.getByRole('switch', { name: 'Dark mode' });
  const palettes = page.getByLabel('Color palettes', { exact: true });
  await palettes.evaluate((element) => {
    element.addEventListener('animationstart', (event) => {
      if (event.target === element) element.dataset.revealPlayed = 'true';
    });
  });
  await page.getByRole('button', { name: 'Browse palettes' }).click();
  await expect(palettes).toHaveAttribute('data-reveal-played', 'true');
  expect(
    await palettes.evaluate((element) => parseFloat(getComputedStyle(element).animationDuration)),
  ).toBeGreaterThan(0);
  expect(
    await themeToggle.evaluate((element) =>
      parseFloat(getComputedStyle(element).transitionDuration),
    ),
  ).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(palettes).toHaveCSS('animation-duration', '0s');
  await expect(themeToggle).toHaveCSS('transition-duration', '0s');
  await expect(themeToggle.locator('[data-rig-layer="1"]')).toHaveCSS('transition-duration', '0s');
});

test('shows keyboard focus on editor actions', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('switch', { name: 'Dark mode' });
  await page.keyboard.press('Tab');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Space');
  await expect(toggle).not.toBeChecked();
  await expect(toggle).toBeFocused();
});

test('keeps help readable inside a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByLabel('How Predesign.md works').click();
  const help = page.getByText('How to use', { exact: true }).locator('..');
  await expect(help).toBeInViewport({ ratio: 1 });
});
