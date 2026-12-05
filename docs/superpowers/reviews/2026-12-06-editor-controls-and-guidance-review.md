<!-- Records the independent review, source-licensing correction, and checks for the simplified controls and development guidance. -->
# Controls and guidance review

The independent read-only review covered the layout dropdown, combined palette list, bottom section navigation, temporary selection requests, guidance compatibility, and exported credits and licenses.

## Important finding resolved

The first Awesome DESIGN.md attribution pointed to an individual GitHub analysis while describing it as MIT. That file declares separate getdesign.md terms. The source was corrected to the pinned MIT repository overview, the individual analysis snapshot was removed, and adaptation descriptions were updated throughout the documentation and export metadata. The general documentation workflow is sufficient for this pack; individual website analyses are excluded.

A regression check first failed because the exported source pointed to the analysis, then passed after it pointed to the reviewed README. The full suites pass after correction. No findings remain deferred.

## Verified behavior

- One layout dropdown presents all seven choices as native radios. Keyboard selection, Escape, outside clicks, and selection focus work.
- All 24 palettes share one bounded list without category tabs or tags. Manual inputs and custom-color detection remain available.
- Selected-component controls replace the empty section 03 below Look & feel. Repeated selection and returning from Guidance focus and reveal that section at both desktop and phone widths.
- Nine development packs preserve the existing four saved IDs. Explicit design values take precedence over general guidance.
- The two community adaptations include source/author/license links in the picker and selected-source revision, changes, and notices in exports. Full distributed licenses match the pinned snapshots byte for byte.

## Review boundaries

Closing the radio dropdown on arrow-key selection is consistent with its documented select-and-close behavior. A two-column palette display still forms one combined list. Focusing the named section rather than its first input provides a stable keyboard destination. Selection requests remain outside the saved design document. These behaviors satisfy the current scope.

## Checks

48 unit/integration tests and 24 Chromium workflows pass. ESLint, Prettier checking, and the production static build pass. All 66 maintained source/configuration files have purpose comments; unchanged third-party source and license files preserve their required formats. No Git operations or deployment were performed.
