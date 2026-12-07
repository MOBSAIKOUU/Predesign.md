# Style Presets Implementation Plan

> **For agentic workers:** Use focused parallel tasks for catalog and motion modules, then integrate and verify. Use superpowers:executing-plans for integration and superpowers:verification-before-completion before delivery.

**Goal:** Deliver 70 genre-specific color/typeface presets with independent preview motion and accurate Markdown export.

**Architecture:** Explicit catalog data per layout family; additive saved-document fields; store actions apply presets without discarding edits. Pure motion tokens feed a finite Web Animations preview hook and the exporter. Existing template structures remain intact.

**Tech Stack:** React, Zustand, Zod, CSS Modules, Web Animations API, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-08-style-presets-design.md`

## Global Constraints

- Seven layout families, exactly ten original presets each; fixed layout structure.
- Presets change only six colors, fontFamily, presetId, and motion.
- Older format-1 saves default to custom appearance with off motion.
- Respect reduced motion; keep replay/pause temporary; export configured motion.
- Prioritize readable named objects/functions and focused files; no dependencies or commits.

## Interfaces

- `src/design/presets/presetCatalog.js`: `stylePresets`, `getPresetsForTemplate(templateId)`, `getStylePreset(id)` returning null for unknown IDs. Preset shape `{ id, templateId, name, description, colors: { primaryColor, backgroundColor, surfaceColor, textColor, mutedColor, borderColor }, fontFamily, motionProfileId }`.
- `src/motion/motionProfiles.js`: `motionProfiles` keyed by precise, gentle, editorial, energetic, cinematic, lateral, cascade, focus, snappy, measured; each has `label`, `description`, `duration`, `stagger`, `easing`, `translateX`, `translateY`, `scale`, `hoverTranslateY`, `hoverScale`. `defaultMotion = { profileId: 'precise', intensity: 'off', speed: 'standard' }`. `resolveMotion(motion)` returns profile tokens scaled by intensity/speed, with `enabled` and an effective hover duration.
- Document adds `presetId: string|null`, `motion: {profileId, intensity: 'off'|'subtle'|'expressive', speed:'quick'|'standard'|'relaxed'}` with defaults for old saves.
- Store adds `applyStylePreset(id)`, `updateMotion(key,value)`, `replayPreviewMotion()`, `togglePreviewMotionPaused()`, temporary `previewMotionReplayCount`, `previewMotionPaused`.
- `src/preview/usePreviewMotion.js`: default hook `usePreviewMotion({containerRef, motion, templateId, replayCount, paused})`, returns `{ reducedMotion }`; targets `[data-preview-element]` roots without editable ancestors. Preset content attributes come from SelectableElement; hover targets `[data-preview-kind='button']` only. Replay does not remount frame/zoom or authored controls.

## Review Focus

- Invalid/cross-family preset IDs and invalid motion tokens are rejected without losing the design.
- Old saves, manual customization, and preset switches preserve expected content and overrides.
- Entrance effects actually play, pause/replay work, and reduced-motion changes cancel effects.
- Nested selection, frame fitting, zoom, and editor themes remain independent.
- Ten-choice browser remains keyboard-accessible, bounded, and usable at 320px.

### Task 1: Explicit catalog (parallel)
- [x] Add catalog tests for 7×10 unique entries, supported fonts/colors/profiles, distinct palette/font combinations and category lookup; watch them fail.
- [x] Implement seven readable preset lists and one catalog module. Verify tests.

### Task 2: Motion engine (parallel)
- [x] Add tests for resolution/off/speed/intensity and actual hook lifecycle including pause/replay/reduced motion; watch them fail.
- [x] Implement profile data, pure resolver, preview hook, and scoped hover CSS. Verify tests; no template mutations.

### Task 3: State and editor integration
- [x] Add failing tests for additive legacy defaults, validation, applying presets, manual customization, persistence, and transient playback.
- [x] Add document fields/defaults and named store actions. Resolve selected preset/motion alongside existing design values.
- [x] Add collapsed family-specific preset picker, separate motion controls, and wire preview animation without remounting the frame.
- [x] Verify state, UI, and browser journeys including fixed structure and zoom preservation.

### Task 4: Export and finish
- [x] Add failing export tests for preset/custom identity, exact motion tokens, off mode, and exclusion of temporary state.
- [x] Add a focused motion/preset formatter and update exporter and README/source map.
- [x] Run unit tests, lint, formatting, build, full browser tests, and inspect desktop/mobile renders. Conduct independent readability/scope/accessibility review and resolve material findings.

## Verification record

Catalog: 70 unique presets, ten per family, supported fonts/profiles, and foreground/accent contrast checks. All 92 unit tests pass. The browser checks exercise every preset, fixed element identities, motion playback, saved preferences, export stability, live reduced-motion changes, and narrow layouts. All 56 browser tests pass, including the full existing regression suite. Lint, formatting, production build, and independent readability/correctness review passed. The final export wording was additionally checked with five export unit cases and two browser export/playback journeys.

Implementation kept the seven template components and their layout files unchanged. New code is split into explicit family catalogs, focused editor components, pure motion tokens, a lifecycle hook, and a dedicated export formatter. Existing interface-polish work remains in the shared checkout. No commits.
