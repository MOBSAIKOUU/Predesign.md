<!-- Explains how to run Predesign.md, navigate its source code, and understand the boundaries of its static first release. -->

# Predesign.md

A visual starting point for your next website. Choose a layout family and structural design, customize its appearance, and download a self-contained Markdown brief for your preferred AI coding tool.

Predesign.md runs entirely in the browser. It has no accounts, backend, or generative AI connection. It remembers the current design and your interface color-mode preference on the current browser.

## Run locally

Verified with Node.js 24.20.0 and npm 11.19.0.

```sh
npm install
npm run dev
```

Open the local address Vite prints, usually `http://127.0.0.1:5173`.

On Windows, use `npm.cmd` in place of `npm` if PowerShell blocks the npm script. No execution-policy change is needed.

## What you can do

- Choose one of seven layout families, then browse ten structural designs for each (70 designs total). Navigation placement, content geometry, and materials vary across Minimalism, Flat Design, Glassmorphism, Neumorphism, Bento Grid, Neubrutalism, Editorial, Technical, Rounded, and Studio Contrast.
- Start in dark mode, or use the sun/moon button in the header to switch the editor to light mode. Your choice is remembered locally and does not change the preview's colors or exported design.
- Browse 24 complete palettes together in one list, or edit individual colors manually.
- Choose from 17 named typefaces and adjust type size, corner radius, density, and shadows.
- Choose optional Off, Fade, Slide, or Stagger motion. Replay and pause/resume affect only the preview; reduced-motion preferences stop animation.
- Click a preview element to focus and scroll to its settings in section 03, below Look & feel. Edit text and element colors there. Component variants remain available for default layouts; structural designs own their composition.
- Select practical development guidance, including credited adaptations of Unslop and Awesome DESIGN.md.
- Download Markdown containing the current design, system defaults, layout proportions, sample content, responsive rules, and selected guidance.

Desktop templates use macOS-style window frames. The mobile template uses an iOS-style device frame. Decorative operating-system chrome is not part of the exported website component hierarchy.

The full frame starts in Fit mode and refits after resizing, content edits, or font loading. The zoom controls share a fixed row with Live preview. Use the dropdown or minus/plus buttons to inspect it at 10–200%; these manual changes return to the frame's top instead of keeping a previously scrolled position. Hold Ctrl/Command and scroll over the canvas for smooth zoom around the pointer. Ordinary scrolling moves enlarged views inside the canvas using the mouse, touch, or keyboard, with space to reach both frame ends. Fit returns to the complete frame, and switching layouts starts in Fit again. Zoom is temporary view state and does not change design tokens, saved content, or exported values. The workspace stays within the screen, including narrow layouts; design controls scroll independently.

Desktop and phone frames share a subtle outer shadow with up to 32px of margin so its edges remain visible. Very short screens use a smaller margin to keep the fitted frame clickable. A quiet repeating cross pattern sits behind the preview in either interface mode. Frame shadows, canvas pattern, and zoom controls belong to the editor and are excluded from the generated website brief.

Editor controls use consistent spacing, readable labels, and neutral dark/light states. Brief fades mark tab changes, dropdowns, help, and notices; hover and focus feedback uses short surface transitions. Reduced-motion preferences make these changes immediate. Motion and shared icon styles are scoped to editor chrome, leaving layout templates and exported design choices independent. On narrow phones the header uses the supplied logo mark to leave room for its actions.

The layout dropdown and palette browser start collapsed and show the current choice. The layout dropdown supports native radio-key navigation, Escape, and outside-click dismissal. All palettes share a bounded scrolling list without categories. Applying a palette changes all six system colors together while preserving typography, spacing, guidance, and element overrides. Editing any color updates the palette selection indicator.

Each family has a bounded design browser with geometric miniatures and material labels. Selecting a design changes its structure and applies its appearance defaults while keeping authored text, compatible selection, guidance, and motion. Previous element presentation overrides are cleared for the new design. Global colors, typeface, size, corners, density, shadow, and motion edits retain its structural identity. Changing families retains global appearance and motion, starts with the default family geometry, and resets family-specific edits. Reset restores the selected design's defaults, clears authored edits, and turns motion Off.

Saved custom designs retain default family geometry and their appearance. Older preset saves adopt the corresponding structural recipe while preserving authored appearance and text. Recognized legacy motion maps to Fade, Slide, or Stagger; invalid saves remain protected. The Markdown brief describes the selected recipe, material, responsive rules, effective tokens, and optional motion without conflicting default-layout instructions.

Generated briefs use revision 2 independently of the saved document format. They establish instruction priority, describe only the selected design, resolve authored titles into sample records, distinguish hidden reference text from visible content, and require readable implementation code and concrete acceptance checks. Material values include current customizations; default layouts retain their own radius caps, fixed paddings, variants, and breakpoints. Region IDs are content references, not instructions to recreate the editor's selection behavior.

Motion effects animate editable content regions once when their settings change or Replay is pressed; frames stay static. Fade changes opacity together; Slide adds 8px vertical travel; Stagger sequences opacity without movement. Skeleton bars share their region's entrance and have no independent shimmer or loading animation. Nested regions share their ancestor's entrance. Effects release their transforms after finishing, and replay preserves the current frame and zoom. Pause is temporary; keyboard focus reveals its containing region immediately. The exported brief includes configured timing, travel, stagger, easing, immediate hover/focus feedback, and reduced-motion rules. Saved designs retain motion settings, while the system preference and playback state stay local to the current view.

Selected-element controls always occupy section 03 after system styles. Every preview selection request reveals and focuses that section, including repeated clicks on the same element or returning from Guidance. Reduced-motion preferences disable smooth scrolling.

Nine webfonts are bundled through [Fontsource](https://fontsource.org/docs/getting-started/install): Inter, Roboto, Open Sans, Lato, Montserrat, Poppins, Merriweather, Playfair Display, and JetBrains Mono. Font requests stay on the static site's own origin. Eight system-font choices use installed fonts with fallback stacks; availability varies by device. Markdown includes the selected readable font name and stack. Font license notices ship in `public/font-licenses` and are copied into the build.

Content regions stay present within the selected composition. Templates use generic labels such as Item 1–3, neutral image placeholders, and static skeletons for secondary details. Entering secondary text replaces its skeleton, and clearing it restores the placeholder. Saved authored text remains intact. The skeletons do not indicate a real request or run a loading animation; Markdown explains how to reproduce them. Navigation and sample controls select elements rather than performing real application actions. Reset sits at the far right of the Design/Guidance tab row and resets the current design.

## Source map

| Folder | Responsibility |
| --- | --- |
| `src/app` | Workspace layout, application header, interface-theme preference, local-save feedback, and lifecycle saving. |
| `src/assets`, `public/favicon*`, `public/apple-touch-icon.png` | Supplied SVG logo variants and browser/home-screen icons derived from the dark logo. |
| `scripts/generate-favicons.js` | Rebuilds raster and ICO favicons from `public/favicon.svg` using the installed Chromium renderer. |
| `src/design` | Zustand state, Zod validation, browser storage, shared style choices, and design resolution. |
| `src/editor` | Template selection, system-style controls, selected-element controls, and guidance selection. |
| `src/preview` | Frame selection, macOS/iOS presentation, and pointer/keyboard element selection. |
| `src/preview/FitPreview.jsx` | Measures the frame, reserves shadow space, and manages temporary fit/zoom controls and scrolling. |
| `src/preview/usePreviewWheelZoom.js` | Handles Ctrl/Command-wheel zoom and preserves the point under the pointer without blocking ordinary scrolling. |
| `src/preview/Skeleton.jsx`, `src/preview/PreviewText.jsx` | Draw neutral placeholders and show authored secondary text in their place. |
| `src/templates` | Explicit React layouts and their fixed metadata and sample records. |
| `src/guidance` | Development instructions and pinned source/attribution metadata for adapted community guidance. |
| `third-party/guidance`, `public/guidance-licenses` | Unchanged guidance snapshots and full licenses included with static distribution. |
| `src/export` | Pure Markdown generation and a separate browser download utility. |
| `src/styles` | Global dark and light neutral application palettes and intentional base styles. |
| `src/design/colorPalettes.js`, `src/design/fontOptions.js` | Complete color presets and named typeface choices shared by controls, validation, and export. |
| `src/design/presets` | Seven explicit lists of ten stable preset identities, palettes/typefaces, and integrity/contrast checks. |
| `src/design/layouts` | Explicit family recipes, navigation/composition metadata, responsive rules, and shared material defaults. |
| `src/preview/DesignMaterials.module.css`, `src/design/materialTokens.js` | Shared content materials and configurable shadows used by preview and export. |
| `src/motion`, `src/preview/usePreviewMotion.js` | Readable motion profiles, effective timing resolution, system preference handling, and finite preview playback. |
| `src/editor/StylePresetPicker.jsx`, `src/editor/MotionControls.jsx` | Bounded family-style browser and independent motion/playback controls. |
| `src/export/createDesignMarkdown.js`, `src/export/markdownFormatting.js` | Ordered brief assembly, Markdown primitives, and literal-text escaping. |
| `src/export/formatBriefContext.js` | Agent task, instruction priority, code-readability requirements, acceptance checks, and brief metadata. |
| `src/export/formatStylePresetMarkdown.js`, `src/export/formatLayoutMarkdown.js` | Selected design identity, structure, and responsive instructions. |
| `src/export/formatAppearanceMarkdown.js`, `src/export/formatMaterialMarkdown.js`, `src/design/appearanceTokens.js` | Effective appearance and material instructions with derived preview values shared at their source. |
| `src/export/formatDefaultPresentation.js` | Explicit presentation exceptions for original family layouts. |
| `src/export/formatContentMarkdown.js`, `src/export/contentRegions.js` | Position-neutral region labels, literal content, resolved sample records, hidden fields, and entrance grouping. |
| `src/export/formatMotionMarkdown.js`, `src/export/formatGuidanceMarkdown.js` | Configured motion, selected advice, original source attribution, and license notices. |
| `src/templates/pages` | Four public-page definitions, shared editable metadata, and their distinct preview arrangements. |
| `e2e` | Real-browser checks against the production static build. |

Start with `src/app/App.jsx`, then follow `src/design/useDesignStore.js` and `src/design/resolveDesign.js`. The preview and exporter share the resolved design rather than maintaining independent copies.

The [architecture design](docs/superpowers/specs/2026-12-05-predesign-architecture-design.md) and [implementation plan](docs/superpowers/plans/2026-12-05-predesign-implementation.md) record the project decisions.

## Readability conventions

Every source and configuration file that supports comments begins with a plain-language explanation of its purpose. Components receive explicit props, store actions have descriptive names, and browser side effects stay outside template markup.

CSS Modules keep class names local to their importing components. Global application variables use the `--app-` prefix; user-configurable preview variables use `--preview-` and live inside the canvas scope. Changing a preview theme does not recolor the editor.

The interface defaults to dark even when the operating system uses light mode. `src/app/interfaceTheme.js` handles its separate storage and document attributes, and `useInterfaceTheme.js` connects that preference to React. Header logos use the supplied dark and light artwork. Favicons always use the dark artwork; the SVG copies omit the original embedded metadata while preserving the drawing. Run `node scripts/generate-favicons.js` after changing `public/favicon.svg` to rebuild the 16/32px PNGs, 16/32/48px ICO, and 180px Apple touch icon.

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

The editor's mode is stored separately under `predesign.interface-theme`. Missing, invalid, or unavailable storage starts in dark mode; switching still works for the current visit if saving is blocked. Resetting the current design leaves the interface preference intact.

Switching templates keeps system styles and compatible guidance, resets element-specific settings, and clears selection. An unreadable save remains untouched on startup until the user edits or explicitly resets the design. Storage failure leaves editing and Markdown download available.

Guidance options cover UI design review, design-system implementation, typography, accessibility, responsive layouts, component architecture, UI states and testing, data tables, and motion. The four original pack IDs are retained so earlier saved selections still restore, with revised names and versioned instructions.

The UI design review pack adapts [Unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky under CC BY 4.0. The Design system implementation pack adapts the MIT-licensed [Awesome DESIGN.md repository overview](https://github.com/voltagent/awesome-design-md) by VoltAgent; individual website analyses have different terms and are excluded. That repository is a reference collection rather than an executable skill. Sources are pinned, credited in the picker, and documented in [third-party notices](third-party/README.md). Exports include selected-source credit, license links, revisions, and changes; the MIT pack includes the full copyright and permission notice. Guidance remains self-contained text, and does not install full skills, run their scripts, or replace configured design values.

The receiving AI tool determines how it implements the brief and may have its own usage costs. Predesign.md itself makes no AI inference requests. The brief specifies the configured page and visual system; business rules, APIs, databases, authentication, and other pages remain separate decisions.
