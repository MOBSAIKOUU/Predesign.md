<!-- Records the focused review and verification of full-frame fitting and usable controls in short windows. -->
# Preview fitting review

The independent read-only review checked geometry, resize observation, responsive workspace sizing, editing, and export independence.

One Important finding was corrected: a pure 40% height for stacked controls left only 3px of scrolling controls at 667x375. A browser regression showed the heading field's visible fraction below 10%. The rail now uses clamp(180px, 40%, 340px); the same field can enter the viewport fully and be edited while the complete preview remains visible.

No other Critical, Important, or Minor findings remain. Natural-height measurements avoid transform feedback; existing width constraints fit the canvas; fitting state is local to presentation. Smaller rendered text at small viewing scales follows the user's full-preview requirement, while editing controls retain their normal size.

48 unit/integration tests and 30 Chromium workflows pass. The fitting checks cover all seven layouts at 1440x900, 1024x640, 844x390, and 390x844, plus short stacked controls at 667x375. They verify actual frame bounds, page overflow, bottom-element selection, and refitting after longer text, font loading, and resizing. Fractional-pixel intersection ratios use a small tolerance alongside explicit frame-bounds checks.

Lint, formatting check, production build, and the 69 maintained source/configuration purpose headers pass. Desktop and shorter-window screenshots were visually inspected. No deployment or Git operations were performed.
