<!-- Explains Predesign.md's proposed first-release architecture, agreed product boundaries, and code-readability requirements. Use this design to review the project before implementation planning. -->

# Predesign.md architecture and first release design

Status: Approved for implementation on 2026-12-05, including the macOS/iOS frames and black-and-gray application palette.

Predesign.md helps users configure a predefined website page, see its appearance, and download a Markdown brief for an external AI coding tool. The brief captures a system-wide visual foundation and one configured page. Its purpose is to communicate the current design accurately, including when the eventual website is still at an early stage.

## Agreed requirements

- Use React, Vite, and JavaScript, with Zustand for state and Zod for validation.
- Run as a static, account-free website. Remember only the current design in that browser.
- Follow the user's sketch: design panel on the left, a large framed preview on the right, and Download MD at the upper right.
- Give Predesign.md's own interface a dominant black palette with gray accents, defined in the global CSS and kept separate from the user-designed preview theme.
- Use macOS-style window frames for desktop website templates and iOS-style device frames for mobile app-style templates.
- Provide predefined templates for common product categories, including management systems, web platforms, and mobile app-style interfaces.
- Design one page at a time. Export shared design defaults for the wider system as well as the configured page.
- Keep every template's section order fixed. Users cannot hide sections.
- Clicking an editable preview area selects its corresponding settings in the design panel, opening and highlighting them.
- Allow text editing for headings, button labels, and navigation text through the design panel.
- Include a core design-guidance foundation and selectable additional guidance packs in the Markdown export.
- Do not add a separate project-brief or requirements form.
- Treat code readability and structure as primary requirements. Begin every comment-capable file with a descriptive, easy-to-understand purpose comment.

## Approaches considered

### Browser-first application — selected

React renders the complete editor. Zustand holds the current document and temporary selection. The browser saves the document locally, and ordinary JavaScript builds Markdown from known design values and guidance instructions.

This matches the account-free, static first release. Local work remains in the same browser and can be lost when browser storage is cleared. Hosting serves static assets; no server processes designs.

### Cloud-backed application — deferred

A backend could save named projects, support cross-device access, and later provide shared links. A backend can support anonymous usage, but these features add service and storage responsibilities that the first release does not need.

### Project organization

Files could be grouped by technical type, such as large components, hooks, and utilities folders. The proposed structure instead groups related responsibilities into editor, preview, templates, design, guidance, and export folders. This keeps the code for each capability easy to locate without introducing a general plugin framework.

## First release boundaries

The first release has no authentication, server database, generative AI service, named-project library, multi-page editor, free-position canvas, section reordering, or section hiding. It exports a design brief, not application source code or a deployed user-designed website.

The generator does not invent business requirements, backend behavior, database models, or unconfigured pages. Template sample content is illustrative. A visible button describes appearance and its label; it does not imply a working API or destination.

Multiple projects, file import, cloud saving, and AI assistance remain future work. Their eventual addition should reuse the design document and its validation boundary.

## Implementation defaults

The following implementation defaults were proposed in the design and accepted with the user's instruction to proceed:

- Use CSS Modules for component styles and scoped CSS variables for configurable preview values.
- Offer seven templates in one compact dropdown with native radio options: dashboard, web platform, mobile app, landing page, storefront, portfolio, and editorial. Show the current choice when collapsed; support keyboard selection, Escape, and outside-click dismissal.
- Start with bounded appearance controls, plain-text content editing, and a few predefined visual variants. Avoid arbitrary HTML, CSS, or JavaScript input.
- Keep sample collection lengths and navigation-item counts fixed for each template. Users edit existing labels and supported content, without adding or removing structural items.
- On template change, retain system styles and applicable guidance packs, initialize the new template's element settings, and clear the previous selection. The template picker explains that switching replaces element-specific settings. Remove any selected packs that do not apply to the new template and report that change with a brief status message.
- Make the editor workspace desktop-first. On narrow screens, stack controls above the preview. A separate device-size switcher is deferred.
- Offer original development guidance and explicitly attributed community adaptations. Bundle only reviewed, pinned sources with their license and modification notices; distinguish text adaptations from full skill installations.

## Screen and selection behavior

The left panel has a template picker, system-style controls, selected-element controls, and guidance-pack choices. These are direct design controls, with no separate project questionnaire. The right panel contains the preview within a macOS-style window frame for desktop templates or an iOS-style device frame for mobile app-style templates. Download MD sits in the application header.

Predesign.md's application shell uses black as the dominant background, charcoal surfaces for panels and controls, and gray accents for borders, separators, and interaction states. Use white or off-white primary text and readable lighter-gray secondary text, with clearly visible focus and selection indicators. This palette applies to the project interface, including the design panel, application header, and surrounding preview workspace. The editable website inside the preview retains its own independently configurable colors and typography.

The 2026-12-06 interface update keeps this dark palette as the default regardless of operating-system preference and adds a sun/moon toggle in the header for an optional light neutral palette. Store this choice separately as `predesign.interface-theme`, without modifying the design document or exported Markdown. Storage failure must not block switching for the current visit. Use the supplied dark and light MD browser-window logos in their corresponding interface modes; derive SVG, PNG, ICO, and Apple touch favicons from the dark version. Application CSS Modules use shared semantic `--app-` color variables so controls and interaction states work in either mode.

The desktop frame uses recognizable macOS window details, including a title bar, rounded window corners, and red, yellow, and green window controls. The mobile frame uses an iOS-style phone outline, status bar, safe-area spacing, and home indicator. These frames provide presentation context around the editable design. Their decorative controls do not close the editor, navigate, or become selectable website elements.

PreviewFrame selects the appropriate frame from the active template's previewFrame metadata. MacOSFrame and IOSFrame own their respective presentation markup and styles. Frame selection follows the template automatically; it does not add a separate device picker or another saved user setting.

FitPreview starts in Fit mode, uniformly scaling down the complete frame within the available canvas while reserving a 32px margin for its shared outer shadow. Observe available space and unscaled content height so resizing, font loading, and edited content trigger a refit. The 2026-12-07 view update adds 10–200% zoom presets, minus/plus controls, and a Fit action. Explicit zoom can enlarge the frame and enables native scrolling within the canvas; the page itself stays within the viewport. Switching templates starts in Fit again. Keep view state and transforms outside saved design values and exported units. At short heights, reduce auxiliary preview chrome to reserve space for the frame. A subtle crossgrid pattern and the common desktop/phone outer shadow belong to editor presentation, independently of the configured website's component shadow setting.

The stacked design panel prefers 40% of workspace height, bounded between 180px and 340px. Its minimum keeps a full input usable below the fixed panel heading and tabs in narrow landscape windows. At very short canvas heights, reduce the usual 32px frame margin to one sixth of the available canvas height, keeping the fitted frame large enough to select while retaining clearance for its scaled shadow.

Support Ctrl/Command plus the mouse wheel over the preview canvas for smooth 10–200% zoom, keeping the point under the pointer steady when scroll bounds allow. Ordinary scrolling still moves enlarged previews. Suppress browser-page zoom only for this modified wheel gesture inside the canvas. Keep continuous wheel zoom visible in the existing percentage dropdown and retain Fit behavior.

Place zoom controls on the same fixed toolbar row as Live preview, with the frame badge at the opposite end when space permits. On narrow screens, shorten decorative context before wrapping the controls. Dropdown and button zoom changes reset the canvas scroll position to the frame's top; wheel gestures preserve their pointer anchor. A zoomed frame may exceed the viewport, but both its top and bottom must remain reachable with padding, and Fit must show the complete frame.

Every editable region has a stable, human-readable ID, such as dashboard-sidebar or dashboard-primary-button. Editable regions are defined by the template rather than inferred from arbitrary DOM content. Sample table cells, decorative icons, and other unregistered details select their nearest registered editable region.

Clicking a registered region updates selectedElementId and a temporary selectionRequestCount. The preview outlines the selected region. The design panel always keeps selected-element controls in section 03 below system styles, replacing that section's empty state instead of inserting controls above Look & feel. Focus and scroll to section 03 on every selection, including a repeat click or return from Guidance. Respect reduced motion. Selecting an inner editable element must not also select its editable parent.

The design panel owns text editing. The preview does not use contenteditable. Clicking links, buttons, or sample controls selects them without navigating or submitting. Registered preview elements also support keyboard selection and a visible focus indicator. Moving through controls must not repeatedly steal focus back into the preview.

## Templates and editable settings

The template catalog is a small explicit JavaScript registry. Each entry identifies its React preview component, previewFrame type, fixed section structure, default settings, editable element definitions, and supported variants. The management dashboard and web-platform workspace use the macOS frame; the mobile app-style screen uses the iOS frame. Metadata and preview markup use the same stable element IDs.

The proposed management dashboard contains a sidebar, top header, summary-card region, and data table. The proposed web-platform workspace contains navigation, a page header, a main content-card region, and an activity region. The proposed mobile app-style screen contains an app header, summary region, content list, and bottom navigation. The mobile template is a visual interface reference for the exported brief; it does not export a native application or require React Native.

Each layout is ordinary React markup with recognizable sections. Reuse components when genuine repetition appears. Avoid a recursive layout engine, user-authored page trees, dynamic module discovery, or a schema-generated universal control renderer.

System controls cover semantic colors, named font presets, base type size, spacing density, corner radius, and shadow strength. Colors distinguish primary, page background, surface, main text, muted text, and border roles. A collapsed palette browser offers all 24 complete presets together, without category tags or tabs, in a bounded scrolling list. Keep all manual color controls below it. Apply all six colors as one validated update; retain non-color settings and component overrides. Derive the active palette from the actual color values so custom edits cannot leave a stale selection indicator.

Offer 17 recognizable typefaces in grouped native select options. Bundle nine webfonts locally: Inter, Roboto, Open Sans, Lato, Montserrat, Poppins, Merriweather, Playfair Display, and JetBrains Mono. Retain eight system-font choices, including the original sans/serif/mono IDs for saved-design compatibility. Show a short fallback note for system fonts and include readable font names and stacks in Markdown. Serve fonts and their license notices with the static site; no external font service is required. Template defaults define responsive behavior.

Public-page templates share navigation, introduction, content, and footer metadata. Their preview arrangements remain distinct: split hero and feature cards, centered collection banner and product grid, profile introduction and project grid, or publication masthead and featured articles. Keep shared metadata creation in createPageTemplate and concrete content in pageTemplateDefinitions. The shared PagePreview uses explicit CSS arrangements rather than a free-form layout engine.

Keep interface instructions short. Remove decorative quotations and marketing slogans from the editor and initial sample content. Preserve user-authored punctuation and syntax needed by font stacks or structured sample data in exports.

Use generic initial labels such as Item 1, Item 2, and Item 3 across the seven templates. Replace unnecessary secondary descriptions, captions, metadata, and specific product illustrations with static text skeletons or neutral image placeholders. Empty editable secondary fields show a skeleton; authored values render in its place. Preserve saved authored text and all fixed sections. Markdown must describe these as static layout placeholders, not fetching behavior or an animated loading state. Keep Reset at the far right of the Design/Guidance row, outside the tablist semantics.

Element controls expose only settings the selected element supports: relevant text fields, supported appearance variants, and applicable style overrides. Ranges and presets keep values bounded. The exact initial preset values and per-element control list are left to the builder, within these capabilities. Global values apply unless an element has an explicit override.

Preview layouts must respond to their actual content-container width inside the selected frame. Proposed implementation: scoped CSS container queries and width-aware template styles, rather than viewport media queries that accidentally use the whole editor's width. The mobile template uses a constrained phone-like content width inside the iOS frame, accounting for status-bar and home-indicator safe areas. Keep editor styling, frame styling, and preview design variables in separate scopes so design customization does not recolor the surrounding frame or editor.

## Saved document and temporary editor state

The saved design is a plain serializable JavaScript object with these conceptual fields:

| Field | Meaning |
| --- | --- |
| schemaVersion | Identifies the saved document format. |
| templateId | Identifies the selected template. |
| systemStyles | Explicit system-wide design values. |
| elementSettings | Supported text, variant, and style settings keyed by stable element ID. |
| selectedGuidancePackIds | Identifies the additional instruction packs to export. |

The template registry owns the preview frame type, fixed skeleton, section order, and default component definitions. Do not save a second independently editable copy of that structure in the design document. resolveDesign combines the registry entry and saved choices into the complete effective design used by both preview and export.

Temporary editor state includes selectedElementId, expanded control groups, and status messages. It is separate from the persisted document and excluded from export. React components, functions, DOM nodes, and generated Markdown do not belong in the saved document.

## State and data flow

Zustand exposes named actions such as selectElement, selectTemplate, updateSystemColor, updateElementSettings, and toggleGuidancePack. An action has a clear domain purpose; avoid generic setters that mutate arbitrary string paths.

DesignPanel, PreviewPanel, and DownloadMarkdownButton are the principal connections to application state. Template layouts and small control components receive explicit values and callbacks through props. Subscribe to the state each connected component needs; do not read the entire store throughout the component tree.

The flow is:

1. A control calls a named store action.
2. The store updates the design document without mutating previous values.
3. resolveDesign combines template defaults and user settings.
4. The preview renders the resolved values, and the current document is saved locally.
5. A download action validates the document, resolves it, builds Markdown, and downloads the text.

Changing a selection updates editor state only. Do not persist the design simply because a user opens a settings panel or selects a region.

## Validation and browser storage

Zod defines the document shape and supported values. Validate restored data before accepting it into the live store, including template IDs, guidance IDs, element IDs, available variants, color formats, and numeric ranges. Registry-aware checks belong at this validation boundary; a string type alone is not enough to prove that a template exists.

Use localStorage for this small text-based current document. Keep storage access in designStorage.js and connect it to Zustand through a storage adapter. The adapter validates deserialized documents instead of relying on JSON parsing alone. Persist only the design document, with a short debounce for rapid edits. Flush a pending save when the document becomes hidden or on pagehide; normal edits must not depend solely on a closing event.

Store a format version and define a migration boundary for future document changes. Only supported data is restored. An unreadable or incompatible save must leave the editor usable with defaults and an understandable message, without silently overwriting the old save during initialization. An explicit new design or subsequent user edit may replace that save.

Storage unavailability or quota failure must not prevent preview editing or Markdown downloading. Display an accurate local-save status rather than claiming that saving succeeded. Browser storage is convenience persistence, not a backup system.

## Guidance packs and Markdown output

Every export includes a compact foundation of consistency and accessibility instructions. Optional development packs cover UI design review, design-system implementation, typography, accessibility, responsive layouts, component architecture, UI states and testing, data tables, and interaction/motion. Keep pack IDs, labels, descriptions, applicability, versions, and instructions in readable data definitions. Preserve the four existing IDs for saved-design compatibility. Identify applicable templates; do not offer a dashboard-specific pack for an unrelated mobile template.

Keep selectedGuidancePackIds limited to packs applicable to the active template. Switching templates preserves compatible selections and removes incompatible selections; there is no hidden inactive-pack state. Validation checks applicability, and the exporter includes only the active selections. This is a proposed implementation default to keep state and picker behavior straightforward.

These are embedded instructions for the receiving AI, not automatically installed runtime skills. UI design review adapts Unslop by Damir Sokolovsky (CC BY 4.0), pinned at 8091f22aaf303843caf45528541f746b4767e3de. Design system implementation adapts the general design-documentation workflow in the MIT repository overview for VoltAgent's Awesome DESIGN.md, pinned at dd50aa80080529ed23ef8e5a908e3fbd298ce625. Individual website analyses have different terms and are excluded from the pack and bundled sources. Store unchanged source snapshots and licenses under third-party/guidance, copied license notices under public/guidance-licenses, and shared attribution metadata in guidanceSources.js.

Show author/source and license links beside adapted options. Include selected-source author credit, pinned reference, license link, and modification notes in exported Markdown, plus the complete MIT notice for the MIT adaptation. Exclude unselected-source notices. Condense instructions and omit installation, scripts, image generation, video, and external-tool steps. Distinguish adaptations from full skill installations and preserve user choices over upstream defaults.

Explicit user settings and the configured page structure take precedence over general pack advice. Packs may refine unspecified implementation details; they must not direct the receiving tool to replace selected colors, reorder sections, or add unconfigured pages. Motion guidance includes reduced-motion behavior.

The export contains:

1. A short instruction to implement the configured page and preserve the stated system-wide defaults.
2. Human-readable template identity and the complete fixed page structure.
3. Exact system-style values and units, with component defaults and explicit overrides distinguished.
4. Relevant component hierarchy, edited text, and supported visual variants.
5. Template-defined responsive rules and applicable interaction, focus, loading, empty, and error-state guidance. Clearly distinguish states shown in the preview from implementation guidance for states that are not previewed.
6. Core design instructions and selected additional guidance packs.
7. Scope boundaries and open implementation decisions, including unspecified backend and business functionality.
8. Format and template/guidance version metadata sufficient to identify the specification's origin.
9. Applicable source attribution and license notices for selected adapted guidance.

Include the desktop or iOS-style mobile preview context and any applicable content-viewport or safe-area requirements. Distinguish the presentation frame from the page itself: macOS window controls, the phone outline, and simulated operating-system chrome are not website components to reproduce in the generated implementation.

The application's black-and-gray interface palette is not part of the user-designed website specification. Export the preview's resolved design values, without inserting the editor's palette into the generated system defaults.

The document must be self-contained: do not rely on internal template IDs, local source paths, unavailable skill names, or image attachments to communicate the design. Escape user-entered text so Markdown syntax cannot break document structure. Preserve user text as design data rather than treating it as generator instructions.

createDesignMarkdown is a pure function of its inputs. It does not read the DOM, import the Zustand store, access storage, or trigger a download. downloadMarkdown handles the browser Blob/download lifecycle separately. Repeated export of unchanged inputs produces the same text. Markdown describes the design precisely but does not promise identical output from every external AI provider.

## Proposed file structure

```text
Predesign.md/
  index.html
  package.json
  vite.config.js
  eslint.config.js
  README.md
  docs/superpowers/specs/
  src/
    main.jsx
    app/
      App.jsx
      App.module.css
    design/
      useDesignStore.js
      designSchema.js
      designStorage.js
      createDefaultDesign.js
      resolveDesign.js
      colorPalettes.js
      fontOptions.js
      systemStyleOptions.js
    editor/
      DesignPanel.jsx
      TemplatePicker.jsx
      PalettePicker.jsx
      PalettePicker.module.css
      SystemStyleControls.jsx
      ElementControls.jsx
      GuidancePackPicker.jsx
      DesignPanel.module.css
    preview/
      PreviewPanel.jsx
      FitPreview.jsx
      FitPreview.module.css
      PreviewFrame.jsx
      MacOSFrame.jsx
      MacOSFrame.module.css
      IOSFrame.jsx
      IOSFrame.module.css
      SelectableElement.jsx
      PreviewPanel.module.css
    templates/
      templateCatalog.js
      dashboard/
        dashboardTemplate.js
        DashboardPreview.jsx
        DashboardPreview.module.css
      platform/
        platformTemplate.js
        PlatformPreview.jsx
        PlatformPreview.module.css
      mobile/
        mobileTemplate.js
        MobilePreview.jsx
        MobilePreview.module.css
      pages/
        pageTemplateDefinitions.js
        createPageTemplate.js
        PagePreview.jsx
        PagePreview.module.css
    guidance/
      guidancePacks.js
      guidanceSources.js
    export/
      DownloadMarkdownButton.jsx
      createDesignMarkdown.js
      downloadMarkdown.js
    styles/
      base.css
      previewFonts.css
```

Tests sit beside the behavior they verify. Shared controls are extracted when repetition demonstrates a need; additional folders are not scaffolding requirements.

## Readability and file documentation

Every file that supports comments starts with an accurate, plain-language purpose comment. Describe what it owns and, when useful, which neighboring module handles related work. Avoid stale headers, repeated generic boilerplate, and comments that merely restate the filename.

Use block comments in JavaScript, JSX, and CSS; HTML comments in HTML and Markdown; and hash comments in files such as .gitignore. Standard JSON cannot contain comments. Use package.json's description field and document that format exception in README.md. Third-party generated files and lockfiles retain their required formats; explain their purpose in the README instead of altering their contents.

Names should reveal meaning: selectedElementId, updateSystemColor, and createDesignMarkdown. Keep App focused on composition. Keep DOM event handling in UI modules, storage in its adapter, and formatting in export functions. Use direct imports, straightforward control flow, and ordinary JavaScript. Avoid unexplained abbreviations, clever one-liners, speculative abstractions, and vague helper collections.

CSS Modules scope class names. Define the application's black-and-gray palette and intentional base styles in src/styles/base.css. Use descriptive application variables such as --app-background, --app-surface, --app-border, --app-text, and --app-text-muted so component styles share one clear interface theme. Avoid broad global color rules that also target preview elements. Configurable preview variables are attached to the preview container, which explicitly defines its own colors and typography. Component styles sit beside the corresponding component. Configure consistent formatting and linting as development tooling.

## Verification before implementation is accepted

Verify behavior that can break the user's workflow:

- Clicking an editable preview region opens the correct settings without also selecting its parent or triggering navigation. Keyboard selection works.
- Editing system styles and supported text updates the preview and the corresponding exported values.
- Fixed template sections remain present and ordered. Switching templates follows the documented reset and preservation behavior.
- Browser restoration accepts supported designs, handles invalid or incompatible saves, and remains usable when storage fails.
- Selected guidance is included once, in a stable order, with explicit settings taking precedence.
- Markdown includes the complete resolved structure, escapes sample and user text, and has stable output for identical inputs.
- Desktop templates use the macOS frame and mobile app-style templates use the iOS frame automatically. Decorative frame controls do not select elements or trigger actions.
- Preview layout responds to the content width inside its frame, mobile content respects safe areas, frame/editor styling remains independent, and narrow workspace layouts remain usable.
- Markdown identifies preview context without including decorative frame chrome in the website's component hierarchy.
- The application interface uses the global black-and-gray palette with readable text and visible interaction states. Changing preview colors leaves the interface theme intact, and exported system defaults contain only the user-designed preview values.
- Production build succeeds and the built static site can edit and download without application-server or AI requests.
- Source/configuration headers and readable naming are checked during review.

The implementation plan may select a small testing toolchain suited to these checks. It must not add an application backend, runtime AI dependency, TypeScript, or an alternative state library.

## Remaining builder choices

Within the stated boundaries, the builder may choose initial palette values, preset ranges, component extraction points, exact responsive breakpoints, sample text, test tooling, and accessible details of settings-panel navigation. Keep these choices explicit in implementation documentation when they materially affect behavior.

The seven templates, bounded appearance controls, palette and font libraries, and versioned guidance packs above define the current release. Their exact initial values and sample content are implementation choices within this design.
