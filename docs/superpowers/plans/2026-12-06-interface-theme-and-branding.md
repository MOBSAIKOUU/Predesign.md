<!-- Records the implementation scope and checks for the requested interface themes and supplied logo assets. -->

# Interface themes and branding

Use the existing React and CSS Module structure. Dark remains the default regardless of operating-system preference. A header button switches the editor to light mode and remembers that choice in a separate localStorage key. The website being designed and its exported Markdown remain independent of this interface preference.

1. Add behavior tests for the default, restoration, keyboard switching, storage failures, and design/export isolation.
2. Add small, clearly named theme helpers and a header toggle; convert editor colors to shared semantic CSS variables with dark and light values.
3. Replace the header mark with the supplied SVG artwork, using the matching variant for each mode. Derive SVG, ICO, PNG, and Apple touch favicons from the dark artwork.
4. Verify both modes in the production browser, including narrow screens, editable controls, reload persistence, and static asset paths. Run the existing checks and request a fresh code review.

Each maintained code file starts with a plain-language purpose comment. No accounts, backend, network fonts, or added runtime dependencies are needed.

## Verification

Completed: 53 unit/integration tests, 36 Chromium checks, ESLint, Prettier, and the production build pass. Browser checks cover light-mode controls down to 320px, both logo variants, each favicon format, preference restoration, unchanged preview appearance and Markdown, and the existing full-frame fitting behavior. Code review found a preview scrollbar inheritance issue; a failing narrow-screen regression test reproduced it before the preview's native styling was isolated from the editor theme.
