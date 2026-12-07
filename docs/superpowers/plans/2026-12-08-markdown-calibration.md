# Markdown Calibration Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans for the formatter integration. Focused recipe audits run in parallel with isolated file ownership. Follow the test-first cycle and preserve all existing uncommitted work.

**Goal:** Make each exported brief accurate, self-contained agent instructions for the selected page, with code readability required in both the generator and generated implementation.

**Architecture:** Keep `createDesignMarkdown` as a short orchestration function. Separate context/priority, appearance/material, content/sample bindings, layout/responsiveness, motion, and optional guidance into named pure formatters. Reuse resolved design values and shared shadow/motion/spacing calculations; audit recipe prose against the actual renderers.

**Tech Stack:** Existing JavaScript, Vitest, React, Playwright, and Markdown export. No dependencies or save-format changes.

**Spec:** Existing approved structural-design specification (`docs/superpowers/specs/2026-12-08-structural-design-presets-design.md`), especially its export/readability requirements, and the user's request to recalibrate generation after implementation.

## Global constraints

- Export only the selected design. Default layouts retain their actual legacy variants and geometry.
- Explicit text/appearance, selected structure, local color overrides, and configured motion take precedence over optional advice. Do not invent business behavior or copy editor controls.
- Preserve literal-text escaping, deterministic ordering, save compatibility, guidance attribution, and license notices.
- Use small named functions and explicit family metadata. Leave changes uncommitted.

## Review focus

- Top/right/bottom navigation must not inherit misleading default labels or forced section order.
- Responsive instructions must state the actual container breakpoints, card spans, source versus visual order, and collapsed navigation.
- Customized shadows, density, corner radius, colors, and fonts must override material defaults without conflicting prose.
- Authored card titles must replace illustrative defaults; hidden text must not become an instruction to display it.
- Motion must describe website regions and nested grouping without requiring editable wrappers or editor playback UI.

## Tasks

### Task 1: Audit recipe accuracy
- [x] Add failing targeted app/public-page instruction tests for confirmed mismatches.
- [x] Correct the seven family recipe catalogs against JSX/CSS, including responsive and content visibility rules.
- [x] Run scoped tests, lint and formatting; report exact corrections.

### Task 2: Recalibrate the formatter pipeline
- [x] Add failing export contract tests for priority, effective values, selected-only materials, sample bindings, motion grouping, implementation readability and scope.
- [x] Extract focused Markdown helpers and formatters; keep the main generator as ordered named calls.
- [x] Share density values with the preview and preserve existing shadow/motion resolution.
- [x] Verify all 70 selected designs and all seven default layouts, including overrides, hostile text, and selected guidance.

### Task 3: Verify and document
- [x] Independently review the generated instructions and generator readability; address actionable findings.
- [x] Run full unit tests, lint, formatting, production build and browser export regressions.
- [x] Inspect representative generated briefs and update the source map/verification record.

## Completion record

The generator now assembles the brief through focused pure formatters. Shared appearance calculations keep derived preview values in sync. All 70 recipe descriptions were audited against the actual renderers, with explicit default-layout exceptions kept in their own formatter. The brief includes instruction precedence, resolved authored sample titles, hidden-field handling, actual entrance grouping, selected material rules, readable-code requirements, and acceptance checks.

Independent review identified legacy action-radius caps, fixed card padding, responsive activity columns, and the fixed mobile progress arc. These corrections and compact component variants have regression coverage. Representative Portfolio Glass, Dashboard Neumorphism, and Mobile Minimalism briefs were inspected. README documents the formatter source map and brief revision 2; saved-document version 1 remains unchanged.

Final verification on 2026-12-08:

- `npm test`: 22 files, 379 tests passed.
- `npx playwright test`: 62 browser tests passed, including both Markdown download regressions and all 70 presets at desktop and narrow widths.
- `npm run lint` and `npm run format:check`: passed.
- `npm run build`: passed; existing large-chunk advisory remains.
- `git -c core.safecrlf=false diff --check`: passed.

Playwright's Windows preview-server cleanup stalled after all cases completed. Stopping only its own preview process allowed normal runner completion with exit code 0 and a passing last-run record. The user's development server was preserved. No changes were committed.
