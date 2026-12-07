/** Guards page briefs against geometry and responsive instructions that contradict the rendered recipes. */
import { describe, expect, it } from 'vitest';
import { createDefaultDesign } from '../createDefaultDesign';
import { stylePresets, getPresetSystemStyles } from '../presets/presetCatalog';
import { createDesignMarkdown } from '../../export/createDesignMarkdown';

const pagePresets = stylePresets.filter((preset) =>
  ['landing', 'storefront', 'portfolio', 'editorial'].includes(preset.templateId),
);

function brief(family, style) {
  const preset = pagePresets.find(
    (candidate) => candidate.templateId === family && candidate.designStyleId === style,
  );
  return createDesignMarkdown({
    ...createDefaultDesign(family),
    presetId: preset.id,
    systemStyles: getPresetSystemStyles(preset),
  });
}

describe('page instructions in generated briefs', () => {
  it.each(pagePresets)('$id describes the actual narrow-container reset', (preset) => {
    const markdown = brief(preset.templateId, preset.designStyleId);
    expect(markdown).toMatch(/(?:at|up to|maximum)[^\n]*680px/i);
    expect(markdown).toMatch(/main[^\n]*flex[^\n]*column/i);
    expect(markdown).toMatch(/(?:clear|reset|remove)[^\n]*(?:spans|grid-column)/i);
    expect(markdown).toMatch(/(?:clear|reset|remove)[^\n]*(?:offsets|margins)/i);
    expect(markdown).toMatch(/footer[^\n]*(?:brand|caption)/i);
    expect(markdown).not.toMatch(/Retain every editable/);
  });

  it('explains the landing neumorphism visual order without changing source order', () => {
    const markdown = brief('landing', 'neumorphism');
    expect(markdown).toMatch(/source order[^\n]*introduction[^\n]*product[^\n]*features/i);
    expect(markdown).toMatch(/product[^\n]*row 1[^\n]*80%/i);
    expect(markdown).toMatch(/introduction[^\n]*row 2[^\n]*530px/i);
    expect(markdown).toMatch(/680px[^\n]*introduction[^\n]*product[^\n]*features/i);
  });

  it('puts the technical storefront catalog left of its introduction on desktop', () => {
    const markdown = brief('storefront', 'technical');
    expect(markdown).toMatch(/1\.8:0\.7[^\n]*catalog[^\n]*left[^\n]*introduction[^\n]*right/i);
    expect(markdown).toMatch(/last product[^\n]*(?:both|two)[^\n]*columns[^\n]*1:1/i);
    expect(markdown).toMatch(/source order[^\n]*introduction[^\n]*catalog/i);
  });

  it.each(['minimalism', 'bento'])(
    'keeps the %s storefront introduction centered despite main alignment',
    (style) => {
      expect(brief('storefront', style)).toMatch(/introduction vertically centered/i);
    },
  );

  it('describes nested technical landing specification columns', () => {
    expect(brief('landing', 'technical')).toMatch(/44px[^\n]*1fr[^\n]*1\.3fr/);
  });

  it('preserves bottom navigation between the portfolio main content and footer', () => {
    const markdown = brief('portfolio', 'rounded');
    expect(markdown).toMatch(/main[^\n]*navigation[^\n]*footer/i);
    expect(markdown).toMatch(/680px[^\n]*main[^\n]*navigation[^\n]*footer/i);
    expect(markdown).toMatch(/second project[^\n]*1:1\.7[^\n]*artwork[^\n]*right/i);
    expect(markdown).toMatch(/block[^\n]*artwork[^\n]*(?:first|before)/i);
  });

  it('keeps technical editorial secondary article text while hiding only its artwork', () => {
    const markdown = brief('editorial', 'technical');
    expect(markdown).toMatch(/1\.7:1[^\n]*(?:lead|first)[^\n]*two rows/i);
    expect(markdown).toMatch(/(?:hide|hidden)[^\n]*secondary[^\n]*artwork/i);
    expect(markdown).toMatch(/(?:retain|keep|visible)[^\n]*(?:captions|titles|details)/i);
  });

  it.each([
    ['storefront', 'glass', /secondary products[^\n]*1:1[^\n]*(?:artwork|image)/i],
    ['storefront', 'rounded', /each product[^\n]*1\.1:1[^\n]*(?:artwork|image)/i],
    ['portfolio', 'technical', /0\.7:1\.3[^\n]*(?:artwork|image)[^\n]*1:1\.6/i],
    ['editorial', 'brutalism', /secondary[^\n]*0\.6:1/i],
    ['editorial', 'rounded', /lead[^\n]*1\.6:1[^\n]*(?:artwork|image)/i],
  ])('%s %s includes nested card geometry', (family, style, geometry) => {
    expect(brief(family, style)).toMatch(geometry);
  });

  it.each([
    ['landing', 'minimalism', '3'],
    ['landing', 'editorial', '3.6'],
    ['storefront', 'technical', '2'],
    ['storefront', 'editorial', '3.7'],
    ['portfolio', 'neumorphism', '2.3'],
    ['portfolio', 'studio', '3.8'],
    ['editorial', 'technical', '2.2'],
    ['editorial', 'studio', '3.6'],
  ])('%s %s scales the primary heading from the configured base size', (family, style, scale) => {
    expect(brief(family, style)).toContain(
      `Set the primary heading to ${scale}em of the configured base font size`,
    );
  });
});
