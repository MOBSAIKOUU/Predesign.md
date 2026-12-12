# Predesign.md product goals

Approved for implementation on 2026-12-12.

## Purpose

Predesign.md helps people choose a distinctive visual direction and export it as a reusable Markdown brief for a coding agent. The brief should work before the user has planned their site structure or after they already have a site to restyle.

## What users should be able to do

- **Choose and tune a recognizable style.** Typography, palette, spacing, surfaces, and component treatments should work together. Presets should be distinguishable even when they use the same preview title.
- **Try the same style in different contexts.** Switch between skeletons such as a landing page and a dashboard to see how the type, colors, and components hold up. The title is the only editable text in the skeleton. Use static placeholder shapes for the remaining content.
- **Export the visual decisions.** The Markdown should describe type hierarchy, including how to style a title, along with semantic color roles, spacing, surfaces, and the treatment of common UI elements. The title text is local to the preview. Users supply their own content, naming, page structure, and product behavior.
- **Explain layout where it expresses the style.** Give guidance that the preview demonstrates and that can adapt to the user's site. For example, a Bento style can suggest grouped content and varied card spans wherever a grid suits the page.

## Preview approach

Switchable previews let users judge the same direction across page types. One curated preview per style would give each direction a tailored showcase and make browsing simpler. We chose switchable previews to demonstrate that the direction can travel across projects.

Give each preview layout a fixed width and height so people can compare styles within the same frame. Fit and zoom scale the whole preview while preserving its layout dimensions. Use a solid background on the editor canvas around the frame.

## First release of the redesigned styles

Start with five styles across the switchable previews. Give each direction a deliberate type hierarchy, palette, spacing rhythm, surface and control treatments, and a clear focal point. Compare styles using the same preview context and title so people can judge what each style changes. Let each direction determine which elements lead, how related content is grouped, and what details carry its identity.

Defer optional guidance packs in the editor and Markdown export to a later release. The first release's brief focuses on the selected style and the guidance needed to apply it.

## Style references

- **Minimalism** uses a narrow reading measure, modest headings, and pale neutral surfaces. [Jaaayy portfolio](https://www.jaaayy.online/)
- **Neobrutalism** pairs geometric display type and pale fills with dark outlines and hard component shadows. [Neobrutal UI theming](https://www.neobrutalui.live/docs/theming)
- **Bento** sizes reading, media, and action tiles according to their roles and uses consistent gutters. [Bentofolio](https://webflow.com/made-in-webflow/website/bentofolio)
- **Utilitarian** uses legible sans-serif type, neutral surfaces, and alignment that makes tasks and supporting information easy to scan. [Zarma Type's Utilitarian design guide](https://zarmatype.com/a-guide-to-utilitarian-design-and-style/)

## How to judge the redesign

- All five presets are distinguishable at a glance in the same preview context. Their typography, emphasis, and component treatments still make them recognizable when compared in grayscale.
- The title is the only text users can edit in any skeleton. Editing it updates the preview.
- Each preview layout maintains its width and height when changing styles or editing the title. The surrounding canvas is a solid color.
- Switching preview examples or editing the title produces the same Markdown brief when the style settings are identical.
- A coding agent can use one brief to style a new page with its own structure and to restyle an existing site while preserving its content, navigation, and behavior.
- Each exported layout suggestion explains a visible feature of the selected style and can be applied where the target site supports it.
