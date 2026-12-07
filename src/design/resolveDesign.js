/** Combines fixed template definitions with explicit user edits so preview and Markdown share identical effective values. */
import { getTemplate } from '../templates/templateCatalog';
import { guidancePacks } from '../guidance/guidancePacks';
import { getStylePreset } from './presets/presetCatalog';
import { defaultMotion } from '../motion/motionProfiles';
import { getLayoutRecipe } from './layouts/layoutCatalog';
import { designStyles } from './layouts/designStyles';

export function resolveDesign(document) {
  const template = getTemplate(document.templateId);
  const preset = getStylePreset(document.presetId);
  const layout = preset ? getLayoutRecipe(template.id, preset.designStyleId) : null;
  const elements = Object.fromEntries(
    template.elements.map((element) => {
      const overrides = document.elementSettings[element.id] ?? {};
      const variant = overrides.variant ?? element.defaultVariant;
      return [
        element.id,
        {
          ...element,
          text: { ...element.defaultText, ...overrides.text },
          variant,
          variantDescription: template.variantDescriptions[element.id][variant],
          styles: { ...overrides.styles },
        },
      ];
    }),
  );

  return {
    template,
    preset,
    layout,
    material: layout ? designStyles[layout.designStyleId] : null,
    motion: { ...defaultMotion, ...document.motion },
    systemStyles: { ...template.defaultSystemStyles, ...document.systemStyles },
    elements,
    selectedGuidancePacks: guidancePacks.filter(
      (pack) =>
        document.selectedGuidancePackIds.includes(pack.id) &&
        pack.compatibleTemplateIds.includes(template.id),
    ),
  };
}
