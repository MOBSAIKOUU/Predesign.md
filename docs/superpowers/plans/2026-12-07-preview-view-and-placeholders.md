<!-- Records the requested preview controls, shadow fix, quieter template defaults, and tab-row reset placement. -->

# Preview view and template placeholders

Keep automatic fitting as the default. Add explicit zoom presets from 10% to 200%, zoom buttons, and a Fit action. Enlarged previews scroll inside the canvas; view settings never alter saved design values or Markdown. Reserve space around the frame so its shared, subtle outer shadow is not cut off. Use a quiet repeating cross pattern behind the frame in both interface modes.

Keep all template sections and editable regions. Use generic primary labels such as Item 1, Item 2, and Item 3, with static skeletons for optional secondary text and image placeholders. Empty editable descriptions show skeletons; authored text replaces them. Describe the placeholders in Markdown so exported briefs match the preview. Existing authored content remains intact.

Move Reset to the far right of the Design/Guidance tab row, outside the tablist semantics.

Implementation order: write focused browser and content/export tests; add bounded zoom and shadow space; introduce small shared skeleton components and update template defaults; move Reset; run the complete checks and a fresh code review. Keep purpose comments and readable names in each maintained code file.

## Verification

Completed: 55 unit/integration tests, 41 Chromium checks, lint, formatting, and the production build pass. Checks cover all seven templates, short and narrow screens, shadow clearance, zoomed scrolling and selection, unchanged exports, authored descriptions replacing skeletons, and Reset placement and behavior. Code review found an old footer-dot selector affecting skeleton bars; a failing regression test confirmed it before scoped bar styles replaced that markup. Short landscape screens use a smaller shadow margin to retain a clickable fitted preview.

## Wheel zoom follow-up

Add smooth Ctrl/Command-wheel zoom inside the preview while preserving ordinary scrolling. This interaction keeps both zooming and panning available. The gesture stays within 10–200%, anchors the point under the pointer when space allows, and does not zoom the browser page. Continuous percentages appear in the existing zoom menu. Ignore gestures past a limit without retaining a stale pointer anchor for a later dropdown zoom. Regression checks first reproduced the missing wheel behavior and the stale-anchor jump.

Follow-up verification: 55 unit/integration tests, 42 Chromium checks, lint, formatting, and the production build pass. The focused code review found no material issues.

## Toolbar and scroll-position follow-up

Move zoom controls onto the Live preview row through explicit toolbar-start and toolbar-end slots in FitPreview. Keep the crossgrid inside its scrolling viewport. Manual dropdown/button zoom resets scroll to the frame's top; wheel zoom retains pointer anchoring. Verify both frame ends remain reachable with padding and Fit shows the complete frame. New regression tests reproduced the old 50–51px toolbar misalignment and a retained 632px scroll offset after changing zoom.

Use the preview's container width for toolbar responsiveness. Review and intermediate-width tests reproduced label overlap at 769px and 844px window widths when the sidebar was visible. Container queries now shorten decorative context before controls collide; focused checks cover 320, 390, 769, 844, 1024, and 1440px widths.

Final toolbar verification: 55 unit/integration tests, 49 Chromium checks, lint, formatting, and the production build pass. The review finding is resolved by the container-width layout and covered by the overlap checks.
