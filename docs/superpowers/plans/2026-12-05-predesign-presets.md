<!-- Records the requested preset expansion, compact selection controls, and checks for this development batch. -->
# Predesign.md preset expansion

The user requested shorter copy, more starting layouts without crowding the editor, 20–30 complete palettes, and recognizable typefaces.

Implementation choices: retain the three featured layouts and reveal four more through a More layouts disclosure. Add landing page, storefront, portfolio, and editorial layouts with distinct fixed content arrangements and editable regions. Show the selected additional layout when the disclosure closes. Use 24 complete palettes, split evenly between professional and playful, in a collapsed palette browser. Preserve individual color controls and component overrides. Offer bundled common webfonts plus familiar system fonts in a grouped native select. Existing saved designs remain valid.

## Tasks

- [x] Add palette application as one validated state change; expand font validation and exported font names. Test palette persistence, preserved overrides, and font exports.
- [x] Add the four layout definitions and previews; integrate the compact chooser, guidance compatibility, and Markdown exports. Test selection and editing in each new layout.
- [x] Add the compact palette browser and grouped typefaces. Bundle webfonts locally so the static app does not require a font service.
- [x] Replace decorative quotes and slogans with concise labels and instructions in the editor and sample content. Preserve user-authored punctuation and necessary code syntax in exports.
- [x] Run formatting, lint, unit/integration tests, production build, and browser tests. Check expanded pickers on desktop and narrow screens; request one fresh final code review.

## Review focus

Palette selection must update all six semantic colors together without resetting typography or element overrides. Custom colors must remove the preset selection indicator. Expanded options must work by keyboard and remain within narrow viewports. Every additional layout must support editing, persistence, and self-contained Markdown. A chosen font must be named accurately and render from local assets or an explicitly described system fallback.
