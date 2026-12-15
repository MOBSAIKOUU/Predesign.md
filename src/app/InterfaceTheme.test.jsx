/** Checks that the editor theme defaults to dark, remembers an explicit choice, and leaves the designed website unchanged. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { designStore } from '../design/useDesignStore';
import { createDesignMarkdown } from '../export/createDesignMarkdown';
import darkLogo from '../assets/md-logo-dark.svg';
import lightLogo from '../assets/md-logo-light.svg';

const themeStorageKey = 'predesign.interface-theme';

beforeEach(() => {
  localStorage.removeItem(themeStorageKey);
  document.documentElement.removeAttribute('data-interface-theme');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.removeItem(themeStorageKey);
  document.documentElement.removeAttribute('data-interface-theme');
});

describe('the interface theme', () => {
  it('starts dark and uses the supplied dark logo', () => {
    render(<App />);
    expect(document.documentElement).toHaveAttribute('data-interface-theme', 'dark');
    expect(screen.getByRole('switch', { name: 'Dark mode', checked: true })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Predesign.md logo' })).toHaveAttribute('src', darkLogo);
  });

  it('restores a saved light preference and its matching logo', () => {
    localStorage.setItem(themeStorageKey, 'light');
    render(<App />);
    expect(document.documentElement).toHaveAttribute('data-interface-theme', 'light');
    expect(screen.getByRole('switch', { name: 'Dark mode', checked: false })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Predesign.md logo' })).toHaveAttribute(
      'src',
      lightLogo,
    );
  });

  it('toggles with the keyboard and remembers the choice without changing the design or export', async () => {
    const user = userEvent.setup();
    render(<App />);
    const designBefore = designStore.getState().design;
    const markdownBefore = createDesignMarkdown(designBefore);
    screen.getByRole('switch', { name: 'Dark mode', checked: true }).focus();
    await user.keyboard('{Enter}');
    expect(document.documentElement).toHaveAttribute('data-interface-theme', 'light');
    expect(localStorage.getItem(themeStorageKey)).toBe('light');
    expect(designStore.getState().design).toBe(designBefore);
    expect(createDesignMarkdown(designStore.getState().design)).toBe(markdownBefore);
    await user.click(screen.getByRole('switch', { name: 'Dark mode', checked: false }));
    expect(document.documentElement).toHaveAttribute('data-interface-theme', 'dark');
    expect(localStorage.getItem(themeStorageKey)).toBe('dark');
  });

  it('falls back to dark for an invalid saved preference', () => {
    localStorage.setItem(themeStorageKey, 'unexpected');
    render(<App />);
    expect(document.documentElement).toHaveAttribute('data-interface-theme', 'dark');
  });

  it('still switches modes when browser storage is unavailable', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Blocked');
    });
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('switch', { name: 'Dark mode', checked: true }));
    expect(document.documentElement).toHaveAttribute('data-interface-theme', 'light');
  });
});
