<!-- Explains how to run Predesign.md, navigate its source code, and understand the boundaries of its static first release. -->

# Predesign.md

A visual starting point for your next website. Choose a fixed layout, customize its design, and download a self-contained Markdown brief for your preferred AI coding tool.

Predesign.md runs entirely in the browser. It has no accounts, backend, or generative AI connection. It remembers only the current design on the current browser.

## Run locally

Verified with Node.js 24.20.0 and npm 11.19.0.

```sh
npm install
npm run dev
```

Open the local address Vite prints, usually `http://127.0.0.1:5173`.

On Windows, use `npm.cmd` in place of `npm` if PowerShell blocks the npm script. No execution-policy change is needed.

## What you can do

- Choose one of seven fixed layouts from a compact dropdown with radio options.
- Browse 24 complete palettes together in one list, or edit individual colors manually.
- Choose from 17 named typefaces and adjust type size, corner radius, density, and shadows.
- Click a preview element to focus and scroll to its settings in section 03, below Look & feel. Edit supported text, appearance variants, and element colors there.
- Select practical development guidance, including credited adaptations of Unslop and Awesome DESIGN.md.
- Download Markdown containing the current design, system defaults, layout proportions, sample content, responsive rules, and selected guidance.

Desktop templates use macOS-style window frames. The mobile template uses an iOS-style device frame. Decorative operating-system chrome is not part of the exported website component hierarchy.

The full frame automatically fits the available preview area. It scales down uniformly when needed and refits after resizing, content edits, or font loading. This viewing scale does not change design tokens or exported values. The workspace stays within the screen, including narrow layouts; design controls scroll independently while the preview stays visible.

The layout dropdown and palette browser start collapsed and show the current choice. The layout dropdown supports native radio-key navigation, Escape, and outside-click dismissal. All palettes share a bounded scrolling list without categories. Applying a palette changes all six system colors together while preserving typography, spacing, guidance, and element overrides. Editing any color updates the palette selection indicator.

Selected-element controls always occupy section 03 after system styles. Every preview selection request reveals and focuses that section, including repeated clicks on the same element or returning from Guidance. Reduced-motion preferences disable smooth scrolling.

Nine webfonts are bundled through [Fontsource](https://fontsource.org/docs/getting-started/install): Inter, Roboto, Open Sans, Lato, Montserrat, Poppins, Merriweather, Playfair Display, and JetBrains Mono. Font requests stay on the static site's own origin. Eight system-font choices use installed fonts with fallback stacks; availability varies by device. Markdown includes the selected readable font name and stack. Font license notices ship in `public/font-licenses` and are copied into the build.

Sections stay present and in their original order. Templates provide visual references with illustrative content; navigation and sample controls select elements rather than performing real application actions.

## Source map

| Folder | Responsibility |
| --- | --- |
| `src/app` | Workspace layout, application header, local-save feedback, and lifecycle saving. |
| `src/design` | Zustand state, Zod validation, browser storage, shared style choices, and design resolution. |
| `src/editor` | Template selection, system-style controls, selected-element controls, and guidance selection. |
| `src/preview` | Frame selection, macOS/iOS presentation, and pointer/keyboard element selection. |
| `src/preview/FitPreview.jsx` | Measures available space and natural frame height, then centers the full preview at a fitting scale. |
| `src/templates` | Explicit React layouts and their fixed metadata and sample records. |
| `src/guidance` | Development instructions and pinned source/attribution metadata for adapted community guidance. |
| `third-party/guidance`, `public/guidance-licenses` | Unchanged guidance snapshots and full licenses included with static distribution. |
| `src/export` | Pure Markdown generation and a separate browser download utility. |
| `src/styles` | Global black-and-gray application palette and intentional base styles. |
| `src/design/colorPalettes.js`, `src/design/fontOptions.js` | Complete color presets and named typeface choices shared by controls, validation, and export. |
| `src/templates/pages` | Four public-page definitions, shared editable metadata, and their distinct preview arrangements. |
| `e2e` | Real-browser checks against the production static build. |

Start with `src/app/App.jsx`, then follow `src/design/useDesignStore.js` and `src/design/resolveDesign.js`. The preview and exporter share the resolved design rather than maintaining independent copies.

The [architecture design](docs/superpowers/specs/2026-12-05-predesign-architecture-design.md) and [implementation plan](docs/superpowers/plans/2026-12-05-predesign-implementation.md) record the project decisions.

## Readability conventions

Every source and configuration file that supports comments begins with a plain-language explanation of its purpose. Components receive explicit props, store actions have descriptive names, and browser side effects stay outside template markup.

CSS Modules keep class names local to their importing components. Global application variables use the `--app-` prefix; user-configurable preview variables use `--preview-` and live inside the canvas scope. Changing a preview theme does not recolor the editor.

JSON does not support comments. `package.json` uses its description field; `package-lock.json` is generated dependency metadata and must remain machine-readable. Generated builds, dependency files, unchanged third-party guidance and licenses, screenshots, traces, and logs retain their original formats.

ESLint checks correctness and React hooks. Prettier maintains consistent formatting.

## Check the project

```sh
npm test
npm run lint
npm run format:check
npm run build
npx playwright install chromium
npm run test:e2e
```

Browser tests use the built `dist` folder, so run the build first. Screenshots and failure traces are written to ignored test output directories.

Use `npm run format` to format maintained source, configuration, and browser tests.

## Build for static hosting

```sh
npm run build
npm run preview
```

Deploy the contents of `dist` to a static host. Relative asset paths allow hosting under a subdirectory. Serve the build over HTTP rather than opening `index.html` directly from disk.

## Saving and export boundaries

The current design is stored under `predesign.current-design` in localStorage. Clearing browser data removes it. There is no named-project library, cloud synchronization, or Markdown re-import in this release.

Switching templates keeps system styles and compatible guidance, resets element-specific settings, and clears selection. An unreadable save remains untouched on startup until the user edits or explicitly resets the design. Storage failure leaves editing and Markdown download available.

Guidance options cover UI design review, design-system implementation, typography, accessibility, responsive layouts, component architecture, UI states and testing, data tables, and motion. The four original pack IDs are retained so earlier saved selections still restore, with revised names and versioned instructions.

The UI design review pack adapts [Unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky under CC BY 4.0. The Design system implementation pack adapts the MIT-licensed [Awesome DESIGN.md repository overview](https://github.com/voltagent/awesome-design-md) by VoltAgent; individual website analyses have different terms and are excluded. That repository is a reference collection rather than an executable skill. Sources are pinned, credited in the picker, and documented in [third-party notices](third-party/README.md). Exports include selected-source credit, license links, revisions, and changes; the MIT pack includes the full copyright and permission notice. Guidance remains self-contained text, and does not install full skills, run their scripts, or replace configured design values.

The receiving AI tool determines how it implements the brief and may have its own usage costs. Predesign.md itself makes no AI inference requests. The brief specifies the configured page and visual system; business rules, APIs, databases, authentication, and other pages remain separate decisions.
