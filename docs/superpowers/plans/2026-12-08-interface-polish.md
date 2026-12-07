# Interface Polish Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Polish the approved editor interface and add restrained accessible motion without changing layout templates.

**Architecture:** Keep React behavior and CSS Modules. Shared motion tokens and keyframes live in base.css, applied only to editor chrome. Module styles own sizing and states.

**Tech Stack:** React, CSS Modules, Lucide, Vite, Playwright, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-08-interface-polish-design.md`

## Global Constraints

- Preserve all template files and preview/export design values.
- Keep existing palette, supplied logo, panel order, and workspace proportions.
- No dependencies, looping animations, or layout animation; support reduced motion.
- Work in the shared checkout; leave the user's `.gitignore` changes intact and leave changes uncommitted for review.

## Review Focus

- Narrow header/toolbar at 320px: controls remain visible without overlap.
- Short viewports: design controls scroll while preview remains reachable.
- Switching themes: preview appearance and exported Markdown are identical.
- Reduced motion: disclosures and button transitions become immediate.
- Keyboard input: focus remains visible and selected controls stay reachable.

### Task 1: Editor polish and motion

**Files:** `src/styles/base.css`, `src/app/App.{jsx,module.css}`, `src/editor/*.jsx`, `src/editor/{DesignPanel,PalettePicker}.module.css`, `src/preview/{PreviewPanel,FitPreview}.{jsx,module.css}`, `src/export/DownloadMarkdownButton.module.css`, `e2e/interface-motion.spec.js`, `README.md`.

**Interfaces:** Existing component props and store actions remain unchanged. Editor-only `data-editor-chrome` attributes scope shared feedback and icon styles.

- [x] Add browser coverage for normal/reduced motion and keyboard focus, using open palettes and header controls; watch normal-motion coverage fail before implementation.
- [x] Apply spacing, color roles, icons, copy, type, layout alignment, details, visuals, and motion in that order across the editor. Preserve preview internals.
- [x] Verify the new browser tests plus the existing responsive, theme-isolation, editing, export, and zoom suites.
- [x] Inspect desktop dark/light and mobile renders (at most three inspection batches), review the diff and template boundary, and document motion behavior.
- [x] Run unit tests, lint, formatting, build, and full browser suite. Expected: all pass. Leave reviewed changes uncommitted.

## Verification

Completed: 55 unit tests, 53 browser tests, lint, formatting, production build, desktop dark/light and mobile visual checks, and independent review. No template, design-state, or Markdown-generation files changed. Changes remain uncommitted.
