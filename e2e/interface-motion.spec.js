/** Checks purposeful editor motion, reduced-motion support, and keyboard focus without involving template animations. */
import { expect, test } from '@playwright/test';

test('animates editor disclosures and feedback, and disables both for reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const themeToggle = page.getByRole('button', { name: 'Switch to light mode' });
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
  await page.getByRole('tab', { name: /Guidance/ }).click();
  await expect(page.getByRole('tabpanel')).toHaveCSS('animation-duration', '0s');
  await expect(page.getByRole('checkbox', { name: 'Typography & design tokens' })).toBeVisible();
});

test('shows keyboard focus on editor actions', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Switch to light mode' });
  await page.keyboard.press('Tab');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Switch to dark mode' })).toBeFocused();
});

test('plays a fresh fade when switching editor tabs', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  // Finish the initial fade so it cannot be mistaken for tab-change feedback.
  await page
    .getByRole('tabpanel')
    .evaluate((element) =>
      Promise.all(element.getAnimations().map((animation) => animation.finished)),
    );
  const tabContainer = page.getByRole('tabpanel').locator('..');
  await tabContainer.evaluate((container) => {
    container.dataset.tabFades = '0';
    container.addEventListener('animationstart', (event) => {
      if (event.target.getAttribute('role') === 'tabpanel') {
        container.dataset.tabFades = String(Number(container.dataset.tabFades) + 1);
      }
    });
  });
  await page.getByRole('tab', { name: /Guidance/ }).click();
  await expect(tabContainer).toHaveAttribute('data-tab-fades', '1');
  await page.getByRole('tab', { name: 'Design', exact: true }).click();
  await expect(tabContainer).toHaveAttribute('data-tab-fades', '2');
});

test('keeps help readable inside a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByLabel('How Predesign.md works').click();
  const help = page.getByText('How to use', { exact: true }).locator('..');
  await expect(help).toBeInViewport({ ratio: 1 });
});
