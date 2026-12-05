<!-- Records the full-preview fitting change and the browser checks that prove frames remain visible and editable. -->
# Fit preview to its canvas

The user wants the complete preview visible without scrolling to see its top and bottom.

- [x] Add failing browser checks for all seven layouts at desktop, short-window, and narrow sizes. Check actual frame bounds, page overflow, bottom-element selection, and fitting after edits and resizing.
- [x] Add a small FitPreview component that observes available space and the unscaled frame height. Scale down uniformly only when needed, center the result, and recalculate when content, fonts, or viewport dimensions change. Keep scale outside saved design values and exports.
- [x] Constrain the workspace to the viewport on narrow screens as well, with the design controls scrolling independently and the preview using the remaining space. Bound the stacked controls rail between 180px and 340px, preferring 40% of workspace height, so inputs remain usable in narrow landscape windows. Remove mobile preview minimum height and prevent canvas scrolling. Reduce auxiliary chrome at short heights.
- [x] Run all tests, lint, formatting, and production build; inspect screenshots and request one independent review. Update architecture and README.

Keep readable file-purpose comments and the existing React/JavaScript stack. Preserve every fixed section, frame proportions, preview selection, design tokens, and Markdown output. Do not crop content or merely hide overflowing parts to simulate fitting.
