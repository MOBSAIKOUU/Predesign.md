<!-- Records the user's requested picker simplification, stable selected-element section, and licensed development guidance. -->
# Editor controls and licensed guidance implementation plan

**Goal:** Simplify choosing layouts and palettes, keep editing in section 03, and provide practical, attributed development guidance.

**Architecture:** Keep React, JavaScript, Zustand, Zod, CSS Modules, current-design local storage, and deterministic Markdown export. Replace layout cards with one dropdown containing native radios. Display all 24 palettes in one bounded list, retaining all manual controls. Always render selected-element controls after system controls, focusing and scrolling section 03 on every selection request, including repeat clicks and returning from Guidance.

**Sources:** Pin the Awesome DESIGN.md repository overview at `dd50aa80080529ed23ef8e5a908e3fbd298ce625` (MIT, VoltAgent) and Unslop at `8091f22aaf303843caf45528541f746b4767e3de` (CC BY 4.0, Damir Sokolovsky). The former is a reference collection, the latter a skill. Use only the MIT overview for the general design-system pack; individual website analyses have separate terms and are excluded. Keep unchanged source and license snapshots under third-party/guidance. Ship license notices as static files, expose attribution beside the choices, and embed relevant credit, modifications, revision, and required notices in each exported brief. Adapt only useful text instructions; no external scripts, paid generation, or additional skill installation.

## Tasks

- [x] Verify picker selection, one combined palette list, bottom section placement and keyboard focus with failing integration/browser checks; implement those controls with purpose comments and readable structure.
- [x] Replace guidance labels and content with UI design review, design-system implementation, typography, accessibility, responsive layouts, component architecture, UI states and testing, data tables, and interaction/motion. Preserve the existing four IDs so previous saves still restore. Add pinned source metadata and license exports. Verify attribution inclusion, deterministic order, and selection-only license inclusion.
- [x] Update architecture and README. Run unit/integration tests, lint, formatting, production build, and browser workflows for desktop/narrow screens and repeated preview selection. Request one read-only independent review and resolve material findings.

## Review focus

Layout radios must keep one selection, work by keyboard, dismiss on Escape/outside clicks, and preserve existing template-switch behavior. All palettes must be reachable in one list while manual edits still clear preset selection. Selecting the same preview component twice or returning from Guidance must reveal the bottom controls again. Existing saved pack IDs remain accepted. Exports remain self-contained with exact configured styles taking precedence over third-party advice, and only selected third-party guidance adds its credit/license notices.
