# Interface polish

Approved direction: precise, calm, practical. Predesign.md is a visual workspace for website design briefs; its world is a designer's workbench. Keep neutral dark/light surfaces, with color in palette swatches and the existing preview. Small monospace `.md` details connect the controls to the exported brief.

Polish the existing shell rather than redesign its structure: improve small text, align spacing to a 4px rhythm, use consistent 36px controls and 8px corners, and remove tracked uppercase labels, decorative badges, and sparkles. Keep the supplied logo, all controls, and their order. Improve selected-element and guidance states. Use scoped editor styles so templates and exports remain unchanged.

Add 140–180ms surface feedback, 180–220ms fades with at most 4px travel for disclosures, tabs, help, and notices. No looping motion or animated layout dimensions. Respect reduced-motion preferences. Keep keyboard focus visible and mobile controls reachable down to 320px.

Approaches: a focused polish preserves the current brand and workspace and is approved; a larger visual redesign would change established layout/palette and is excluded. No new images or dependencies are needed.

Excluded: template components/styles/content, design state, export semantics, new functionality, deployment. Preserve the user's existing `.gitignore` edit.

## Applied polish

The original interface was already restrained. The audit found tiny 8–11px text, arbitrary spacing, inconsistent controls/icons, tracked uppercase labels, decorative sparkles, and a beta badge. This justified a focused polish using the existing brand.

1. Spacing: regularized the rail, header, field groups, cards, and footer around 4px steps.
2. Color: preserved both neutral palettes and made selection, hover, and focus states consistent.
3. Icons: scoped 16px/1.5-stroke Lucide icons to editor chrome; replaced the guidance sparkle with a document icon and removed redundant decorations.
4. Copy: used sentence case and shorter helper text; removed the beta badge.
5. Type: raised labels and captions to 11–13px, section titles to 14px, and retained the existing type family and monospace file details.
6. Layout: preserved workspace structure, rail width, and template contents; kept mobile actions and help inside the viewport.
7. Details: unified 8px control corners, clarified guidance cards, and improved field focus and selected states.
8. Visuals: retained palette swatches and the existing live preview as the product's color moments. No generated images or prompts were needed.
9. Motion: added 160ms feedback and 200ms fades/reveals with at most 4px travel. Reduced motion sets both durations to zero. Shared keyframe shorthands live in global custom properties to avoid CSS Modules name rewriting; keyed tab panels replay fades on each switch.

Workflow reference: [Unslop by Damir Sokolovsky](https://heydamir.design/unslop), licensed CC BY 4.0.
