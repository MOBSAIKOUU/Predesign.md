/** Reads and applies the editor's color mode separately from the website design and its saved document. */
const storageKey = 'predesign.interface-theme';

export function readInterfaceTheme() {
  try {
    return localStorage.getItem(storageKey) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function applyInterfaceTheme(theme) {
  document.documentElement.dataset.interfaceTheme = theme;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.content = theme === 'light' ? '#f5f5f5' : '#141414';
}

export function saveInterfaceTheme(theme) {
  try {
    localStorage.setItem(storageKey, theme);
  } catch {
    // The toggle still works for this visit when the browser blocks local saving.
  }
}
