<!-- Describes the implementation tasks, module contracts, and verification steps for building Predesign.md from its approved architecture. -->

# Predesign.md Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking. The user has authorized development in this session.

**Goal:** Build a readable, static website design configurator with selectable templates, a connected preview, local persistence, and self-contained Markdown export.

**Architecture:** Zustand holds a serializable design document and separate temporary editor state. Template metadata and user settings resolve into one model consumed by preview components and a pure Markdown generator. Zod validates restored and exported designs.

**Tech Stack:** React, Vite, JavaScript, Zustand, Zod, CSS Modules, Lucide icons; Vitest and Testing Library for behavior checks, Playwright for browser checks.

**Spec:** `docs/superpowers/specs/2026-12-05-predesign-architecture-design.md`

## Global Constraints

- Use React, Vite, and JavaScript, with Zustand for state and Zod for validation.
- Run as a static, account-free website. Remember only the current design in that browser.
- Keep every template's section order fixed. Users cannot hide sections.
- Do not add a separate project-brief or requirements form.
- Begin every comment-capable file with a descriptive, easy-to-understand purpose comment.
- Use macOS-style window frames for desktop website templates and iOS-style device frames for mobile app-style templates.
- Give Predesign.md's own interface a dominant black palette with gray accents, defined in the global CSS and kept separate from the user-designed preview theme.
- Keep template JSX explicit, imports direct, action names descriptive, and storage/export side effects outside presentation components.

## Review Focus

1. Corrupt, unsupported, or unavailable storage must not crash the editor or silently overwrite an unreadable save on startup; test in Task 2.
2. Nested element clicks and keyboard selection must select exactly one editable region without navigation; test in Task 4.
3. Markdown punctuation, fenced-code markers, multiline labels, and HTML-like text must remain literal design content; test in Task 3.
4. A template switch must reset element overrides, clear selection, preserve global styles, and drop incompatible guidance; test in Task 2.
5. Narrow preview containers and mobile frames must preserve usable content and independent editor colors; test with browser interactions in Task 5.

## Workspace and progress

This folder contains documentation but no Git repository. Work in the user-provided directory; do not initialize a repository solely for process tooling. Keep progress in `.superpowers/sdd/2026-12-05-predesign-implementation/progress.md`. Git-dependent task scripts and commits are inapplicable until the user chooses to initialize version control.

## Task 1: Design model and template definitions

**Files:** Create root package/configuration files, `src/templates/templateCatalog.js`, each template's metadata file, `src/guidance/guidancePacks.js`, `src/design/createDefaultDesign.js`, `src/design/resolveDesign.js`, and `src/design/designModel.test.js`.

**Interfaces:**

- `templateCatalog`: array of template metadata, each with id, label, category, description, previewFrame, sections, elements, defaultSystemStyles, and responsiveRules.
- `getTemplate(templateId)`: returns metadata or throws a clear unsupported-template error.
- Each element defines id, label, description, kind, defaultText, supportedVariants, defaultVariant, and editableTextLabels.
- `guidancePacks`: array with id, name, description, compatibleTemplateIds, version, and instructions.
- `createDefaultDesign(templateId = 'dashboard')`: returns `{ schemaVersion: 1, templateId, systemStyles, elementSettings: {}, selectedGuidancePackIds: [] }`.
- `resolveDesign(document)`: returns `{ template, systemStyles, elements, selectedGuidancePacks }`; elements include defaults plus explicit overrides.

- [x] Add package scripts for dev, build, preview, lint, test, test:watch, and test:e2e. Install dependencies and configure Vite, ESLint, Vitest, and Playwright.
- [x] Write failing model tests: resolving a user primary color `#9c6cff` preserves it; a `dashboard-title` text override `Inventory overview` appears without altering another element; fixed section IDs retain their order; mobile resolves an iOS frame; unknown templates are rejected.
- [x] Run `npm.cmd test -- src/design/designModel.test.js`; observe missing model behavior.
- [x] Implement metadata, original guidance packs, default construction, and the resolver with direct named exports.
- [x] Run the model tests and full available suite; expected zero failures.

## Task 2: Validated state and current-design persistence

**Files:** Create `src/design/designSchema.js`, `src/design/designStorage.js`, `src/design/useDesignStore.js`, and `src/design/designStore.test.js`.

**Interfaces:**

- `designSchema.safeParse(value)`: validates the document, bounds, template/element/variant IDs, and guidance applicability.
- `createDesignStorage({ storage, onStatusChange, saveDelay })`: returns `load()`, `scheduleSave(document)`, and `flush()`; storage exceptions become statuses rather than render failures.
- `createDesignStore({ storage } = {})`: returns an isolated Zustand store for testing and application use.
- `useDesignStore`: application hook exposing `design`, `selectedElementId`, `saveStatus`, `notice`, `selectElement(id)`, `selectTemplate(id)`, `updateSystemStyle(key, value)`, `updateElementSettings(id, changes)`, `toggleGuidancePack(id)`, and `restoreDefaults()`.
- Persistence subscribes only to document changes. Selection is not stored. Browser lifecycle handlers flush pending saves in the application setup with cleanup.

- [x] Write failing tests: edited document restores while selection does not; unknown IDs and out-of-range values are rejected; malformed saved JSON remains untouched until a user edit; unavailable storage still permits editing; switching dashboard to mobile preserves `#9c6cff`, resets text, clears selection, and removes dashboard-only guidance; selection alone performs no save.
- [x] Run `npm.cmd test -- src/design/designStore.test.js`; observe missing behavior.
- [x] Implement a strict Zod schema, guarded localStorage adapter with short debounced saves, named state actions, and reset/preservation behavior.
- [x] Run the state tests and complete available suite; expected zero failures.

## Task 3: Self-contained Markdown export

**Files:** Create `src/export/createDesignMarkdown.js`, `src/export/downloadMarkdown.js`, and `src/export/createDesignMarkdown.test.js`.

**Interfaces:**

- `createDesignMarkdown(document)`: validates and resolves the document; returns deterministic Markdown including structure, effective values, content, responsive/state guidance, selected original packs, scope limits, and version metadata.
- `downloadMarkdown(markdown, filename)`: downloads UTF-8 Markdown and revokes its temporary object URL.

- [x] Write failing tests: a changed primary color and heading are exported; unchanged input produces identical output; selected guidance appears once in catalog order; sections are complete and fixed; macOS/iOS chrome is described as reference framing rather than website content; editor palette is not injected; literal `# Heading`, backticks, brackets, angle brackets, and multiline text cannot create new document structure.
- [x] Run `npm.cmd test -- src/export/createDesignMarkdown.test.js`; observe missing export behavior.
- [x] Implement readable section-formatting helpers, safe literal text encoding, semantic token tables, and the separate browser download utility.
- [x] Run export tests and the complete available suite; expected zero failures.

## Task 4: Editor, selectable previews, and frames

**Files:** Create the app, editor, preview, template JSX and CSS Module files described in the spec; `src/components/Icon.jsx` if shared icon presentation warrants it; `src/export/DownloadMarkdownButton.jsx`; `src/styles/base.css`; `src/app/App.test.jsx`; test setup.

**Interfaces:**

- `DesignPanel`: subscribes to relevant state and renders template, system, selected-element, and guidance controls. Selected controls are scrolled into view without stealing focus during ordinary edits.
- `PreviewPanel`: resolves the current document and passes explicit design and selection props to the active template.
- `SelectableElement({ element, selectedElementId, onElementSelect, children, ...presentationProps })`: provides click/keyboard selection, visible focus/selection, and propagation boundaries without invalid nested button markup.
- `PreviewFrame({ frameType, children })`: chooses `MacOSFrame` or `IOSFrame`; decorative chrome is inert.
- Template components receive `{ design, selectedElementId, onElementSelect }` and explicitly render their fixed sections.
- `DownloadMarkdownButton`: reads current document, generates text, triggers download, and reports an accessible status.

- [x] Write failing integration tests: clicking the dashboard title opens its text control; typing updates preview text; nested button selection leaves its parent unselected; keyboard Enter selects; changing template produces the iOS frame; guidance toggle changes selected state; corrupt storage does not prevent render.
- [x] Run `npm.cmd test -- src/app/App.test.jsx`; observe missing interface behavior.
- [x] Build the black/charcoal workspace, readable neutral controls, narrow left rail, large framed canvas, header download action, and compact guidance selectors. Use local system fonts, semantic application variables, and independent preview variables.
- [x] Implement bounded appearance controls and text editing with clear labels; all sections remain fixed and visible.
- [x] Implement explicit dashboard, platform, and mobile layouts with realistic sample content; frame metadata controls macOS or iOS presentation.
- [x] Run integration tests, full unit suite, lint, and production build; expected zero failures.

## Task 5: Browser verification, documentation, and final review

**Files:** Create `e2e/editor.spec.js`, `playwright.config.js` if not already present, and `README.md`. Update this plan and progress ledger with actual results.

- [x] Add browser assertions for preview selection and text editing, color isolation, refresh restoration, fixed sections, mobile frame selection, narrow workspace overflow, keyboard operation, and Markdown download contents. Verify the built static site, not an application backend.
- [x] Run `npm.cmd run test:e2e`; fix demonstrated failures with regression coverage.
- [x] Inspect desktop and mobile screenshots for clipping, contrast, hierarchy, and frame fidelity. Keep screenshot artifacts under ignored test output.
- [x] Write README setup commands, architecture navigation, file-header conventions, JSON/lockfile comment exceptions, local-save limitations, and current capabilities.
- [x] Run `npm.cmd test`, `npm.cmd run lint`, `npm.cmd run build`, and `npm.cmd run test:e2e`; expected all pass.
- [x] Request one fresh whole-project review against the approved spec and plan. Address important findings with failing regression tests, then rerun affected checks and the full suite.
- [x] Report implemented behavior, validation evidence, local run instructions, and any material remaining limitation. Do not publish or push the project.
