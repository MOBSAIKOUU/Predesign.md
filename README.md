<!-- Describes the Predesign.md workspace, portable Markdown export, and local development. -->

# Predesign.md

Choose a visual direction and download a reusable Markdown brief for your coding tool. Use it to style a new project at any stage or apply it to an existing interface with its own content and behavior.

## Use the workspace

1. Choose Minimalism, Editorial, Utilitarian, Neobrutalism, or Bento.
2. Try it on a landing page, dashboard, web platform, mobile app, storefront, portfolio, or editorial page skeleton. Each desktop layout is 1040 × 640 and the mobile layout is 326 × 620, measured inside their decorative frames. Fit and zoom scale the complete preview. On phones, tap Controls or Preview to expand that pane. Tap the active button again to restore the split view.
3. Edit the preview title to see the display typography with your own words. Look & feel includes 24 palettes with muted accents, warm neutrals, and readable text roles. Advanced appearance contains individual colors, size, density, radius, shadow, and optional motion.
4. Download the Markdown for the effective color roles, type hierarchy, spacing, component treatments, applicable layout principles, and motion. The same style and settings produce identical Markdown across preview layouts, title edits, editor themes, and zoom levels.

Paste the downloaded brief alongside your implementation request. Name the screen and any constraints so the coding agent can apply the style to the right part of the project. For example, “Restyle the existing invoice list and its filters using the brief below. Keep sorting, pagination and saved filters working.” The brief includes style-specific visual checks and flags normal text colors below 4.5:1 on the selected page or surface color. It leaves the selected colors intact.

The workspace runs in the browser and saves the current design locally. A prior page-based save migrates its compatible style direction, system styles, motion, preview layout, and authored page title. Saved Technical designs open under Utilitarian with their saved settings. Switching presets applies the new style's appearance defaults and keeps the preview title and layout. Undo style change restores the previous appearance once during the current session. Reset restores the selected style's appearance defaults, resets the preview title, and turns off motion. Optional guidance packs are deferred to a later release.

The editor theme defaults to dark and is saved independently. Preview motion respects the device's reduced-motion preference. Webfonts and their licenses ship with the static build.

## Develop locally

```sh
npm install
npm run dev
```

Open the local address Vite prints. On Windows, use `npm.cmd` if PowerShell blocks the npm script.

```sh
npm test
npm run lint
npm run format:check
npm run build
npx playwright install chromium
npm run test:e2e
```

Browser tests serve the built `dist` folder on a dedicated port (52931 by default, configurable with `PREDESIGN_TEST_PORT`). Use `npm run preview` to serve it locally. Deploy the contents of `dist` to a static host.

## Source map

| Folder | Responsibility |
| --- | --- |
| `src/app` | Editor shell, theme, and local-save status |
| `src/design` | Style directions, appearance, validation, and persistence |
| `src/editor` | Style choices and customization controls |
| `src/preview` | Fixed skeleton layouts, preview frames, and Fit and zoom |
| `src/motion` | Motion recipes and reduced-motion preference |
| `src/export` | Markdown generation and download |
| `src/templates`, `src/design/presets` | Original catalogs used to verify the compact migration data in `src/design/legacyCatalog.json` |
| `e2e` | Browser-level verification of the production build |

See the [product goals](docs/superpowers/specs/2026-12-12-predesign-product-goals.md) for the redesign requirements.
