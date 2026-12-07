/** Ensures every structural brief describes its actual recipe without inherited layout contradictions. */
import { expect, it } from 'vitest';
import { stylePresets, getPresetSystemStyles } from '../design/presets/presetCatalog';
import { getLayoutRecipe } from '../design/layouts/layoutCatalog';
import { designStyles } from '../design/layouts/designStyles';
import { createDefaultDesign } from '../design/createDefaultDesign';
import { createDesignMarkdown } from './createDesignMarkdown';

it.each(stylePresets)('exports actual geometry and material for $id', (preset) => {
  const document = {
    ...createDefaultDesign(preset.templateId),
    presetId: preset.id,
    systemStyles: getPresetSystemStyles(preset),
  };
  document.systemStyles.fontFamily = 'courier';
  const recipe = getLayoutRecipe(preset.templateId, preset.designStyleId);
  const markdown = createDesignMarkdown(document);
  expect(markdown).toContain(`Recipe: ${recipe.id}`);
  expect(markdown).toContain(`Navigation: ${recipe.navigation}`);
  for (const rule of [...recipe.layoutRules, ...recipe.responsiveRules])
    expect(markdown).toContain(rule);
  expect(markdown).toContain('Material: ' + designStyles[preset.designStyleId].label);
  expect(markdown).toContain('| Content panels | Background |');
  expect(markdown).toContain('Courier New');
  expect(markdown).toContain('| Effect | Off |');
  expect(markdown).not.toContain('## Fixed page structure');
  expect(markdown).not.toContain('## Layout proportions');
  expect(markdown).not.toContain('Visual behavior:');

  Object.assign(document.systemStyles, { cornerRadius: 8, density: 'compact', shadow: 'none' });
  const customized = createDesignMarkdown(document);
  expect(customized).toContain('| Content panels | Shadow | none |');
  expect(customized).toContain('| Navigation | Shadow | none |');
  expect(customized).toContain('| Primary action | Shadow | none |');
  expect(customized).toContain(
    `Navigation radius: ${preset.designStyleId === 'rounded' ? 12 : 8}px`,
  );
  expect(customized).toContain('| Recipe padding adjustment | -4px |');
});
