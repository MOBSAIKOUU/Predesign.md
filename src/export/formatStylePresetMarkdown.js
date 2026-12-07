/** Identifies the chosen design without assigning preset defaults to customized appearance. */
import { markdownSection } from './markdownFormatting';

export function formatStylePresetMarkdown({ template, preset, layout, material }) {
  return markdownSection('Style preset', [
    `Layout family: ${template.label} (${template.id})`,
    `Style preset: ${preset ? `${preset.name} (${preset.id})` : 'Default layout'}`,
    layout ? `Composition: ${layout.description}` : null,
    material ? `Material: ${material.label} (${material.id})` : null,
    'The effective design values below include global customization. Preset names and style labels identify the design; they do not authorize replacing those values with another palette or typeface.',
  ]);
}
