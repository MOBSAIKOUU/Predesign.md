# Structural design presets

## Intent and scope

Replace the existing palette/typeface-only preset model with 70 distinct design variants, ten under each of the seven layout families. A variant owns navigation placement, content composition, component treatments, and a recognizable visual style. Global editing customizes appearance, typeface, and optional motion without replacing that structure. Preserve the existing emphasis on code readability.

This supersedes the earlier constraint that every preset must retain its family's default structure. The seven family types and their purpose remain: dashboard, web platform, mobile app, landing page, storefront, portfolio, and editorial. Keep an unselected/default layout available for old custom designs.

## Approach

Use explicit family-specific layout recipes composed from readable family components, with shared material styles and shared semantic appearance values. This is the recommended approach: it accommodates real navigation/content rearrangements while keeping editable regions and responsive rules understandable.

Independent copies of all 70 pages would duplicate editing and accessibility behavior. Extending color presets alone cannot express the requested structural differences. A general drag-and-drop page builder adds an editing model outside this request.

## Ten directions per family

Use six requested styles across all families, with four additional directions. Each cell below specifies an actual composition; styles do not merely recolor the default. Existing preset IDs can remain stable for saved-design compatibility while their labels and structural metadata change.

| Style | Dashboard | Web platform | Mobile app | Landing page | Storefront | Portfolio | Editorial |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Minimalism | Slim top navigation; full-width report followed by metrics | Top navigation; focused single-column collection | Top navigation; summary above a compact list | Centered text-led hero; horizontal features | Compact top navigation; asymmetric collection lead | Side index; single-column project sequence | Left masthead; lead story above article rows |
| Flat Design | Left navigation; metrics band above two-column report | Horizontal tabs; workspace beside activity | Bottom tabs; full-width flat sections | Left hero text with right product panel; feature bands | Category navigation across top; uniform catalog | Top navigation; equal project tiles | Colored section navigation; modular story columns |
| Glassmorphism | Floating top bar; translucent report and summary panels | Floating left rail; layered collection and activity | Floating bottom dock; layered summary and list cards | Floating navigation; overlapping hero and product panel | Translucent side categories; product canvas | Floating navigation; overlapping project feature | Translucent top bar; offset lead and supporting stories |
| Neumorphism | Right navigation; inset metrics and a wide chart | Inset top navigation; soft collection tiles beside activity | Inset tab strip; raised summary and activity cards | Embedded navigation; centered product panel and supporting copy | Left categories; soft inset product grid | Right navigation; raised project index and large work panel | Inset masthead; two balanced story columns |
| Bento Grid | Icon rail; mixed-span metrics/chart/table grid | Top navigation; mixed-span collection and activity grid | Compact header; mixed-span summary/activity tiles | Side navigation; mixed-span hero and feature grid | Top navigation; mixed-span collection/product grid | Compact top bar; mixed-span project mosaic | Compact masthead; mixed-span lead and article grid |
| Neubrutalism | Heavy left navigation; offset metrics and boxed report | Bottom navigation band; hard-edged workspace blocks | Strong top tabs; offset summary and stacked list | Boxed side navigation; oversized type and offset feature blocks | Bold header; oversized lead product and hard-edged catalog | Boxed top navigation; oversized project rows | Strong masthead; boxed lead story and stacked index |
| Editorial | Narrow left index; report-led reading column and metric sidebar | Side index; long-form workspace with activity footnotes | Quiet header; reading-style summary and ordered activity | Masthead navigation; split editorial hero and numbered features | Masthead; collection story beside product list | Left biography column; vertical project stories | Narrow left index; wide feature story and secondary reading column |
| Technical | Compact top utility bar; dense report with right metric rail | Left tool rail; compact workspace and right activity rail | Top utility tabs; compact status summary and activity rows | Top utility navigation; spec-like product panel and feature list | Horizontal category strip; dense catalog with right collection summary | Left project index; wide specification-like work cards | Top topic strip; compact lead story and right article index |
| Rounded | Floating left navigation; large metric cards with a lower report | Pill-like top navigation; rounded work groups and lower activity | Floating bottom tabs; rounded summary above grouped activity | Rounded top navigation; off-center hero and grouped features | Rounded category rail; large product tiles and collection panel | Floating bottom navigation; large rounded project sequence | Rounded top categories; large lead and paired supporting cards |
| Studio contrast | Bottom navigation; split metrics/report composition | Right navigation; large workspace beside a narrow activity column | Bottom navigation; large summary beside a compact secondary tile | Right navigation; full-height split hero and stacked feature panels | Right category rail; feature product beside a two-column catalog | Right project index; full-width featured project and paired works | Right topic index; feature story beside stacked supporting stories |

Recipe names and metadata must describe implemented geometry rather than unsupported product features. Keep editable content roles within each family, repositioning them and splitting presentational wrappers as needed. No invented backend behavior, new business flows, or copied brand assets.

## Appearance and editing

- Family selection determines the product/page context. Design preset selection determines structure and material style.
- Global colors, typeface, size, corners, density, shadows, and optional motion customize the selected design. They do not change navigation placement, composition, or preset identity.
- Show the selected design name after manual appearance changes, with a quiet customized indicator if helpful. Separate structural identity from whether colors match a palette.
- Preset cards show miniature layout/material previews, style labels, and names. Swatches and an Aa sample alone are insufficient for structural designs.
- Selecting another design keeps compatible authored text and selection where the same editable region remains. It applies the new design's appearance defaults and clears prior element presentation overrides so those overrides do not defeat the new material. Motion remains a separate global choice.
- Preserve the supplied editor shell and theme independence. These visual styles belong to the website preview, not the surrounding editor.

### State transitions

These are implementation proposals, chosen to make preset selection predictable and saved work recoverable:

| Action | Structure | Appearance | Authored text | Motion |
| --- | --- | --- | --- | --- |
| Global appearance/typeface edit | Keep selected design | Apply requested edit | Keep | Keep |
| Global motion edit | Keep selected design | Keep | Keep | Apply requested supported effect |
| Select a different design in the same family | Use selected recipe | Load that design's colors, font, size, corners, density, shadows, and material defaults; clear element presentation overrides | Keep compatible fields | Keep |
| Select a different family | Use the family's default recipe initially | Preserve current global appearance | Existing family-switch reset rules apply | Keep |
| Reset current design | Keep selected design, or family default when none is selected | Restore that design's defaults; clear element presentation overrides | Restore default content | Off |
| Load an old custom save with no selected preset | Keep original family default geometry | Preserve saved values and overrides | Keep | Map legacy motion to supported effects |
| Load an old save with a selected preset ID | Adopt the new structural recipe associated with the same stable ID | Preserve saved values and compatible overrides; do not apply fresh defaults just by loading | Keep | Map legacy motion to supported effects |

Existing non-null preset IDs adopt their new recipe on restoration. This avoids maintaining an additional hidden legacy layout collection. New design labels/style tags describe the revised structure. Old custom/default designs keep their existing geometry. Navigation placement and composition are owned by the design recipe and take precedence over older component-variant settings that could conflict with them.

## Material styles

Minimalism uses restrained hierarchy and sparse dividers. Flat uses solid surfaces and simple shapes. Glass uses translucent panels and limited backdrop blur over a visible background. Neumorphism uses closely related surfaces with directional raised/inset shadows and sufficient text/control contrast. Bento uses genuinely mixed grid spans. Neubrutalism uses solid borders, offset shadows, strong contrast, and deliberate type hierarchy. The other four directions vary typography, density defaults, and material details while retaining their own compositions.

Appearance controls adapt to each material consistently: changing a color updates semantic surfaces; corners and shadow choices customize treatment without silently replacing the underlying design. Each design defines readable starting colors and fonts. Include explicit material/responsive rules in exported briefs.

## Motion simplification

Proposed compact selection: Off, Fade, Slide, Stagger.

- Off is the default for new designs; preset selection preserves the user's motion choice.
- Fade changes opacity only with no movement.
- Slide moves whole outer content regions a short distance together, with no scaling.
- Stagger reveals content regions in a visible sequence, with no simultaneous scale or directional effect.
- Remove the ten overlapping genre profiles and the separate intensity/speed menus. Use sensible bounded timings for each of the three effects.
- Replay and pause/resume appear only while motion is enabled. Respect reduced-motion preferences and keep keyboard focus immediate and clear.
- Preserve ordinary interaction feedback; no decorative loops or motion on editable text updates.
- Map old saved profile choices to the nearest supported effect, retain Off, and avoid invalidating saved designs. Export the resolved supported behavior, never obsolete profile names or editor playback state.

## Implementation boundaries and readability

Keep explicit layout recipes in small per-family modules. Use descriptive component names for navigation, headers, content, and secondary regions. Reuse shared editing, semantic color resolution, and material primitives. Avoid one giant 70-way component or a collection of loosely named boolean CSS flags.

Resolve effective layout/material/appearance in shared pure code used by preview and export. Keep responsive structure definitions with each family recipe. Keep motion handling separate from design layout code. Update schema, store, saved-design restoration, picker, exporter, and tests together. Leave changes uncommitted and preserve existing work.

## Verification

- Catalog: exactly ten designs per family with valid material/recipe references and meaningful structural differences from default.
- Preview: verify actual navigation and region geometry, mixed spans, material effects, mobile collapse rules, and no overflow at narrow sizes.
- State: global appearance/motion edits preserve selected structure; design switching preserves compatible content; old saves restore through explicit compatibility handling.
- Motion: Off/Fade/Slide/Stagger have measurably different effects, honor live reduced-motion changes, and preserve frame/zoom during replay.
- Export: reports the actual selected composition, material rules, effective tokens, responsive behavior, and current supported motion.
- Run unit tests, lint, formatting, production build, browser regressions, and representative visual checks for every family/style combination.
