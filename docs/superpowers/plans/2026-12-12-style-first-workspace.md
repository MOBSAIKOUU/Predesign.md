# Style-first workspace implementation plan

> Use superpowers:executing-plans to implement and verify the changes in the current checkout.

**Goal** A five-style workspace with fixed skeleton previews and a portable Markdown style brief.

**Architecture** Store the active direction, effective system styles, motion and preview preferences in a versioned document. Derive preview and export presentation from the same direction and appearance values. Use the existing editor shell, zoom controls, frames, font and color controls, and local persistence.

**Stack** React, Zustand, Zod, CSS Modules, Vitest and Playwright.

**Spec** [Predesign.md product goals](../specs/2026-12-12-predesign-product-goals.md).

## Tasks

- [x] Define Minimalism, Editorial, Technical, Neubrutalism, and Bento as global style directions. Validate and migrate older documents, including the existing title, system styles, and motion. Test that changing preview context preserves the active style and adjustments.
- [x] Replace the page editor with style selection, system controls, a preview selector, and a title field. Render all seven contexts as fixed skeletons with style-specific hierarchy, proportions, and surfaces. Apply a solid editor canvas and preserve Fit, zoom, and reduced motion. Test desktop and mobile scaling and a very long title.
- [x] Generate the style brief from effective appearance and motion values. Exercise the download path to verify byte-for-byte equality after title and layout changes, and verify that customized colors, type, and style-specific layout advice appear. Defer guidance packs from the editor and download.
- [x] Update documentation and regression tests for the redesigned workflow. Run unit, lint, format, build, and browser checks. Compare all five styles with a shared title and inspect representative mobile and desktop skeletons.

## Verification

Passed 67 unit tests and 26 Chromium tests against the production build, along with lint, formatting, and build checks. Reviewed the five landing styles side by side in color and grayscale and inspected dashboard and mobile previews. The browser suite covered all 35 style and layout combinations.
