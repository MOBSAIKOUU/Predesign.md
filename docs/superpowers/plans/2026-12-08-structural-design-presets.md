# Structural Design Presets Implementation Plan

> **For agentic workers:** Use focused parallel tasks for independent family renderers and motion; root integrates state, metadata, materials, picker, and export. Verify each deliverable with meaningful tests before completion.

**Goal:** Replace 70 color-only choices with real structural designs and simplify optional motion.

**Architecture:** Stable preset IDs gain explicit designStyleId fields. Seven readable recipe catalogs define ten compositions each. New family renderers consume resolved layout recipes while existing renderers remain available for unselected/default saves. Shared material CSS operates on explicit content markers. Global appearance remains independent from structural identity.

**Tech Stack:** React, CSS Modules, Zustand, Zod, Web Animations, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-08-structural-design-presets-design.md` (approved).

## Contracts

- Canonical designStyleId values: minimalism, flat, glass, neumorphism, bento, brutalism, editorial, technical, rounded, studio. Labels come from `src/design/layouts/designStyles.js` through `designStyles[id]`.
- `src/design/layouts/layoutCatalog.js` exports `getLayoutRecipe(templateId, designStyleId)`, `layoutRecipes`. Recipe shape: `{ id, templateId, designStyleId, navigation, composition, description, layoutRules: string[], responsiveRules: string[] }`.
- Navigation values are descriptive: top, left, right, bottom, floating-top, floating-left, floating-bottom, inset-top, icon-left. Renderer maps them explicitly and collapses side positions on narrow screens.
- Each resolved design has `preset`, `layout` (recipe or null), `material` (style definition or null), existing `elements`, `systemStyles`, and `motion`.
- Every new preview root has `data-design-root`, `data-family`, `data-layout-style={layout.designStyleId}`, `data-navigation={layout.navigation}`, `data-composition={layout.composition}`. Navigation region: `data-design-navigation`. Main content: `data-design-main`. Shared material targets: `data-design-surface` on cards/panels, `data-design-action` on primary action. Existing SelectableElement IDs stay intact.
- Shared CSS module `src/preview/DesignMaterials.module.css` exports `materials`, applied to frameArea with `data-design-style={layout?.designStyleId ?? 'default'}`. Parent frameArea becomes an inline-size container for responsive queries. Do not style decorative frame chrome.
- Catalog `getPresetSystemStyles(preset)` combines shared appearance defaults, material defaults, preset colors/typeface. Preset application resets appearance and element presentation overrides; keeps compatible text and motion. Global edits keep presetId. Reset keeps selected preset and resets its defaults/text/motion Off.
- Motion retains serializable object `{profileId,intensity,speed}` for compatibility but canonical profiles are only fade/slide/stagger; intensity off|subtle and speed standard. `normalizeMotion` maps valid old profiles/intensity/speed to canonical values; unknown fields/IDs remain invalid. UI selects Off/Fade/Slide/Stagger in one control and hides playback when Off. Motion owner updates resolver/hook/UI/formatter/tests together.

## Task ownership and steps

### Task 1: App family renderers (parallel)
- [x] Add failing tests for resolved structural variants rendering existing editable regions in dashboard, platform, mobile.
- [x] Add focused design renderers/CSS and dispatch from original renderers only when design.layout is present. Implement ten matrix compositions per family and responsive side navigation collapse.
- [x] Verify targeted tests and readability; root conducts browser geometry checks.

### Task 2: Public-page family renderers (parallel)
- [x] Add failing tests for landing/storefront/portfolio/editorial structural variants and existing editable IDs.
- [x] Add focused shared public-page design components and explicit per-family composition CSS. Preserve existing default renderer. Implement all forty matrix compositions and responsive collapse.
- [x] Verify targeted tests and readable component decomposition.

### Task 3: Compact motion (parallel)
- [x] Replace overlapping recipes with three distinct effects; add migration, lifecycle, and Off tests before implementation.
- [x] Update motion modules, MotionControls, formatter and tests for Off/Fade/Slide/Stagger without intensity/speed menus. Maintain live reduced motion and finite pause/replay behavior.
- [x] Verify focused tests and exact export parity.

### Task 4: Shared structural foundation and state (root)
- [x] Add failing tests for seventy valid recipes, persistent structural identity during global edits, new-design transitions, reset, and old-save restoration.
- [x] Implement explicit style metadata, per-family recipe catalogs, preset identity extensions/defaults, material CSS, resolved design integration, and state changes.
- [x] Add geometric miniatures to picker; update labels and global customization feedback. Integrate actual layout/material/responsive export rules.

### Task 5: Verify and finish (root)
- [x] Update old tests that asserted superseded color-only semantics. Add browser checks for all seventy actual structures, style effects, global edit retention, migrations, new motion and responsive behavior.
- [x] Inspect representative previews across every family/style and fix clipping, empty regions, overflow, and unreadable defaults.
- [x] Run full unit/browser suites, lint, formatting, production build, and independent code review. Preserve existing work; leave changes uncommitted.

## Review focus

- Visual navigation placement and content geometry must follow the actual recipe, including responsive collapse, rather than just data attributes.
- Material choices remain visibly distinct and global appearance controls do not discard structural identity.
- No duplicated editable IDs or lost authored fields; old custom saves retain their default geometry.
- Export structure/material/motion rules must match the preview and omit conflicting default instructions.
- Readable per-family code, keyboard selection, bounded gallery, short/narrow viewports, and zoom independence.

## Review resolutions

Independent state/export and renderer reviews identified action accent scope, inherited dashboard table overrides, hardcoded material shadows, inset metrics, density-sensitive padding, and paused keyboard focus. Each is addressed with shared action/material helpers, explicit report color scope, density offsets, and a focus-aware finite motion hook. Browser checks cover these controls and all seventy navigation geometries at desktop and narrow widths.

## Final verification

- Full Vitest suite: 18 files, 273 tests passed.
- Full Chromium Playwright suite: 60 tests passed, including all seventy desktop geometries and all seventy narrow-frame compositions.
- ESLint, Prettier check, production build, and git diff whitespace check passed. Vite reports a bundle-size advisory for the main JavaScript chunk (approximately 538 kB, 149 kB gzip).
- Visual contact sheets inspected for every family and all ten styles. Temporary captures and logs are in ignored .superpowers output.
- Two independent reviews completed; actionable findings resolved and covered by focused regression checks. Changes remain uncommitted.
