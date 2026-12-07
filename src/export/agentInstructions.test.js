/** Checks the brief as instructions an independent implementation agent can follow. */
import { describe, expect, it } from 'vitest';
import { createDefaultDesign } from '../design/createDefaultDesign';
import { getPresetsForTemplate, getPresetSystemStyles } from '../design/presets/presetCatalog';
import { createDesignMarkdown } from './createDesignMarkdown';

function selectedDesign(templateId, styleId) {
  const preset = getPresetsForTemplate(templateId).find((entry) => entry.designStyleId === styleId);
  return {
    ...createDefaultDesign(templateId),
    presetId: preset.id,
    systemStyles: getPresetSystemStyles(preset),
  };
}

describe('agent implementation instructions', () => {
  it('defines instruction priority, one-page scope, readable code and observable verification', () => {
    const markdown = createDesignMarkdown(selectedDesign('landing', 'glass'));
    expect(markdown).toContain('## Instruction priority');
    expect(markdown).toContain('## Implementation and code readability');
    expect(markdown).toContain('## Acceptance checks');
    expect(markdown).toContain('small, clearly named components');
    expect(markdown).toContain('Do not rebuild the Predesign.md editor');
    expect(markdown).toContain('not a requirement for content editing');
    expect(markdown).not.toContain('Reuse system defaults on future pages.');
    expect(markdown.indexOf('## Instruction priority')).toBeLessThan(
      markdown.indexOf('## Selected design structure'),
    );
  });

  it('uses position-neutral region names and keeps overrides local', () => {
    const document = selectedDesign('mobile', 'minimalism');
    document.elementSettings['mobile-primary-button'] = { styles: { accentColor: '#c9314e' } };
    const markdown = createDesignMarkdown(document);
    expect(markdown).toContain('### App navigation');
    expect(markdown).not.toContain('### Bottom navigation');
    expect(markdown).toContain('Region ID: mobile-navigation');
    expect(markdown).toContain('Color overrides apply to this region');
    expect(markdown).toContain('#c9314e');
  });

  it('exports the effective accent foreground and shared density values after customization', () => {
    const document = selectedDesign('dashboard', 'rounded');
    Object.assign(document.systemStyles, {
      primaryColor: '#ffdd00',
      density: 'compact',
      shadow: 'none',
      cornerRadius: 8,
    });
    const markdown = createDesignMarkdown(document);
    expect(markdown).toContain('| Accent foreground | #171717 |');
    expect(markdown).toContain('| Base card padding | 10px |');
    expect(markdown).toContain('| Recipe padding adjustment | -4px |');
    expect(markdown).toContain('Navigation radius: 12px');
    expect(markdown).not.toContain('Navigation radius: 36px');
  });

  it.each(['landing', 'storefront', 'portfolio', 'editorial'])(
    'replaces illustrative titles with authored %s titles',
    (family) => {
      const document = selectedDesign(family, 'bento');
      document.elementSettings[`${family}-content`] = { text: { item1: 'Authored lead' } };
      const markdown = createDesignMarkdown(document);
      expect(markdown).toContain('"title": "Authored lead"');
      expect(markdown).not.toContain('"title": "Item 1"');
    },
  );

  it('keeps material instructions specific to the selected family and actual glass opacity', () => {
    const portfolio = createDesignMarkdown(selectedDesign('portfolio', 'glass'));
    expect(portfolio).toContain('72%');
    expect(portfolio).toContain('blur(16px)');
    const landing = createDesignMarkdown(selectedDesign('landing', 'neumorphism'));
    expect(landing).not.toContain('Storefront collection');
    expect(landing).not.toContain('portfolio introduction');
    expect(landing).not.toContain('editorial introduction');
  });

  it('describes stagger targets and nested grouping without exporting an editing UI', () => {
    const document = selectedDesign('dashboard', 'flat');
    document.motion = { profileId: 'stagger', intensity: 'subtle', speed: 'standard' };
    const markdown = createDesignMarkdown(document);
    expect(markdown).toContain('### Entrance region order');
    expect(markdown).toContain('report shares the metrics/chart entrance');
    expect(markdown).toContain('Reveal a focused region immediately');
    expect(markdown).not.toContain('outermost editable content regions');
  });

  it('keeps hidden workspace copy out of visible field instructions without discarding it', () => {
    const document = selectedDesign('dashboard', 'bento');
    document.elementSettings['dashboard-sidebar'] = { text: { workspace: 'Saved workspace name' } };
    const markdown = createDesignMarkdown(document);
    const navigation = markdown
      .split('### Workspace navigation')[1]
      .split('### Workspace utility bar')[0];
    expect(navigation.indexOf('Retained text not displayed')).toBeLessThan(
      navigation.indexOf('Saved workspace name'),
    );
    expect(navigation).toContain('do not add it to the visible page');
  });

  it('resolves platform collection labels and preserves input data while exporting literal JSON', () => {
    const document = selectedDesign('platform', 'studio');
    document.elementSettings['platform-content'] = { text: { card1: '<Draft> `notes`' } };
    const before = structuredClone(document);
    const markdown = createDesignMarkdown(document);
    expect(markdown).toContain('"title": "\\u003cDraft\\u003e \\u0060notes\\u0060"');
    expect(markdown).not.toContain('<Draft>');
    expect(document).toEqual(before);
    expect(createDesignMarkdown(document)).toBe(markdown);
  });

  it('preserves fixed legacy padding while applying compact card padding', () => {
    const document = createDefaultDesign();
    document.systemStyles.density = 'compact';
    document.elementSettings['dashboard-sidebar'] = { variant: 'compact' };
    const markdown = createDesignMarkdown(document);
    expect(markdown).toContain('| Base card padding | 10px |');
    expect(markdown).toContain('| Recipe padding adjustment | 0px |');
    expect(markdown).toContain('9px horizontal sidebar padding');
    expect(markdown).toContain('fixed layout and component-variant paddings stay unchanged');
  });

  it.each([
    ['dashboard', 6],
    ['platform', 6],
    ['mobile', 7],
    ['landing', 24],
  ])('preserves the default %s primary-action radius', (family, radius) => {
    const document = createDefaultDesign(family);
    document.systemStyles.cornerRadius = 24;
    expect(createDesignMarkdown(document)).toContain(`Primary action radius: ${radius}px`);
  });

  it('exports legacy padding, activity-grid and progress exceptions', () => {
    const dashboard = createDesignMarkdown(createDefaultDesign('dashboard'));
    expect(dashboard).toContain('metric-card padding is fixed at 11px');
    const platform = createDesignMarkdown(createDefaultDesign('platform'));
    expect(platform).toContain('Collection text bodies use fixed 12px padding');
    expect(platform).toContain('three-column activity-entry grid');
    const mobile = createDesignMarkdown(createDefaultDesign('mobile'));
    expect(mobile).toContain('stroke-dasharray: 270; stroke-dashoffset: 108');
  });

  it.each(['minimalism', 'editorial'])(
    'keeps %s border declarations on valid instruction rows',
    (style) => {
      const document = selectedDesign('landing', style);
      const border =
        style === 'minimalism'
          ? `1px solid transparent; border-bottom-color: ${document.systemStyles.borderColor}`
          : `1px solid ${document.systemStyles.borderColor}; border-width: 1px 0 0`;
      const markdown = createDesignMarkdown(document);
      expect(markdown).toContain(`| Content panels | Border | ${border} |`);
      expect(markdown).toContain(`| Navigation | Border | ${border} |`);
      expect(markdown).not.toContain('treatment.navigationBorder');
      expect(markdown).not.toContain('treatment.panelBorder');
    },
  );

  it('keeps legacy compact component padding distinct from global density', () => {
    const platform = createDefaultDesign('platform');
    platform.elementSettings['platform-header'] = { variant: 'compact' };
    expect(createDesignMarkdown(platform)).toContain(
      'compact introduction uses 19px vertical and 20px horizontal padding',
    );
    const mobile = createDefaultDesign('mobile');
    mobile.elementSettings['mobile-list'] = { variant: 'compact' };
    expect(createDesignMarkdown(mobile)).toContain(
      '10px vertical padding in the default variant and 6px in the compact variant',
    );
  });
});
