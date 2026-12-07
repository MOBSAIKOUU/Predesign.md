/** Collects family-specific style choices and provides lookups shared by the editor and saved designs. */
import { dashboardPresets } from './dashboardPresets';
import { platformPresets } from './platformPresets';
import { mobilePresets } from './mobilePresets';
import { landingPresets } from './landingPresets';
import { storefrontPresets } from './storefrontPresets';
import { portfolioPresets } from './portfolioPresets';
import { editorialPresets } from './editorialPresets';
import { defaultSystemStyles } from '../systemStyleOptions';
import { designStyles } from '../layouts/designStyles';

export const stylePresets = [
  ...dashboardPresets,
  ...platformPresets,
  ...mobilePresets,
  ...landingPresets,
  ...storefrontPresets,
  ...portfolioPresets,
  ...editorialPresets,
];

export function getPresetsForTemplate(templateId) {
  return stylePresets.filter((preset) => preset.templateId === templateId);
}

export function getStylePreset(id) {
  return stylePresets.find((preset) => preset.id === id) ?? null;
}

/** A new design starts with its own material defaults; subsequent global edits stay independent. */
export function getPresetSystemStyles(preset) {
  return {
    ...defaultSystemStyles,
    ...designStyles[preset.designStyleId].systemStyles,
    ...preset.colors,
    fontFamily: preset.fontFamily,
  };
}
