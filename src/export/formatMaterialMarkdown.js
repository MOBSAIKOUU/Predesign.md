/** Resolves material instructions for one selected style and family using effective global values. */
import { getAppearanceTokens } from '../design/appearanceTokens';
import { bulletList, markdownSection, markdownTable } from './markdownFormatting';

function getMaterialTreatment({ material, template, systemStyles: theme }) {
  const { shadows, accentForeground } = getAppearanceTokens(theme);
  const treatment = {
    panelBackground: theme.surfaceColor,
    panelBorder: `1px solid ${theme.borderColor}`,
    panelShadow: shadows.surfaceShadow,
    navigationBackground: theme.surfaceColor,
    navigationBorder: `1px solid ${theme.borderColor}`,
    navigationShadow: shadows.surfaceShadow,
    navigationRadius: theme.cornerRadius,
    actionBorder: '1px solid transparent',
    actionShadow: shadows.surfaceShadow,
    notes: [],
  };

  switch (material.id) {
    case 'minimalism':
      treatment.panelBackground = 'transparent';
      treatment.navigationBackground = treatment.panelBackground;
      treatment.panelBorder = `1px solid transparent; border-bottom-color: ${theme.borderColor}`;
      treatment.navigationBorder = treatment.panelBorder;
      treatment.notes.push(
        'Use restrained decoration and clear open space. Preserve the configured shadow choice even when the panel background is transparent.',
      );
      break;
    case 'flat':
      treatment.navigationBackground = `color-mix(in srgb, ${theme.primaryColor} 8%, ${theme.surfaceColor})`;
      treatment.notes.push(
        'Use solid surfaces and direct controls. The effective shadow choice above overrides the original flat material default.',
      );
      if (template.id === 'editorial')
        treatment.notes.push(
          `The introduction is a solid accent block: background ${theme.primaryColor}, foreground ${accentForeground}.`,
        );
      break;
    case 'glass':
      treatment.panelBackground = `color-mix(in srgb, ${theme.surfaceColor} 82%, transparent)`;
      treatment.navigationBackground = treatment.panelBackground;
      treatment.panelBorder = `1px solid color-mix(in srgb, ${theme.textColor} 18%, transparent)`;
      treatment.navigationBorder = treatment.panelBorder;
      treatment.notes.push(
        `Use backdrop-filter: blur(12px) on navigation and material panels. Tint the canvas with a radial accent wash at 15% 0%: 22% accent fading to transparent at 65%, over ${theme.backgroundColor}.`,
      );
      if (['landing', 'storefront', 'portfolio', 'editorial'].includes(template.id)) {
        const opacity = ['storefront', 'portfolio'].includes(template.id) ? 72 : 75;
        treatment.notes.push(
          `Introduction overlay: color-mix(in srgb, ${theme.surfaceColor} ${opacity}%, transparent), 1px solid ${theme.borderColor}, ${theme.cornerRadius}px corners, backdrop-filter: blur(16px). Keep its recipe-specific overlap; do not apply that overlap to other regions.`,
        );
      }
      break;
    case 'neumorphism':
      treatment.panelBackground = `color-mix(in srgb, ${theme.backgroundColor} 75%, ${theme.surfaceColor})`;
      treatment.navigationBackground = treatment.panelBackground;
      treatment.panelShadow = shadows.raisedShadow;
      treatment.navigationShadow = shadows.insetShadow;
      if (template.id === 'dashboard')
        treatment.notes.push(
          `Metric cards use inset shadow: ${shadows.insetShadow}. Chart and report panels retain the raised shadow.`,
        );
      if (template.id === 'storefront')
        treatment.notes.push(
          `The collection container also uses inset shadow: ${shadows.insetShadow}.`,
        );
      if (template.id === 'portfolio')
        treatment.notes.push(`The introduction also uses raised shadow: ${shadows.raisedShadow}.`);
      if (template.id === 'editorial')
        treatment.notes.push(`The introduction also uses inset shadow: ${shadows.insetShadow}.`);
      break;
    case 'bento':
      treatment.notes.push(
        `Use genuinely mixed spans from the layout rules. A material surface that is the first child in its group has background color-mix(in srgb, ${theme.primaryColor} 9%, ${theme.surfaceColor}).`,
      );
      break;
    case 'brutalism':
      treatment.panelBorder = `2px solid ${theme.textColor}`;
      treatment.navigationBorder = treatment.panelBorder;
      treatment.actionBorder = treatment.panelBorder;
      treatment.panelShadow = shadows.hardShadow;
      treatment.navigationShadow = treatment.panelShadow;
      treatment.actionShadow = treatment.panelShadow;
      treatment.notes.push(
        'Use heading weight 900. Keep deliberate static block offsets separate from entrance animation; preserve the configured typeface and corner radius.',
      );
      break;
    case 'editorial':
      treatment.panelBackground = 'transparent';
      treatment.navigationBackground = treatment.panelBackground;
      treatment.panelBorder = `1px solid ${theme.borderColor}; border-width: 1px 0 0`;
      treatment.navigationBorder = treatment.panelBorder;
      treatment.notes.push(
        'Use primary heading weight 500 and letter-spacing -0.035em. Preserve the selected font; an editorial material does not imply switching to a serif font.',
      );
      break;
    case 'technical':
      treatment.panelBorder = `1px solid color-mix(in srgb, ${theme.textColor} 28%, ${theme.borderColor})`;
      treatment.navigationBorder = treatment.panelBorder;
      treatment.notes.push(
        "Keep the configured font and density. Use the recipe's precise utility rows and dividers without forcing a monospace font or a different compactness setting.",
      );
      break;
    case 'rounded':
      treatment.navigationRadius = theme.cornerRadius * 1.5;
      treatment.notes.push(
        "Use generous grouped shapes while retaining the exact configured radius; do not restore the preset's original 24px corners after a global edit.",
      );
      break;
    case 'studio':
      treatment.navigationBackground = theme.textColor;
      treatment.panelBorder = `3px solid ${theme.textColor}; border-width: 0 0 3px`;
      treatment.notes.push(
        `Navigation text, secondary labels, and active accents use ${theme.backgroundColor} against ${theme.textColor}. Other regions retain the global accent and text colors.`,
      );
      break;
  }
  return treatment;
}

export function formatMaterialMarkdown(design) {
  if (!design.material) return null;
  const { systemStyles: theme, material } = design;
  const tokens = getAppearanceTokens(theme);
  const treatment = getMaterialTreatment(design);
  return markdownSection('Material and visual treatment', [
    `${material.label}: ${material.description}`,
    markdownTable(
      ['Target', 'Property', 'Effective value'],
      [
        ['Content panels', 'Background', treatment.panelBackground],
        ['Content panels', 'Border', treatment.panelBorder],
        ['Content panels', 'Radius', `${theme.cornerRadius}px`],
        ['Content panels', 'Shadow', treatment.panelShadow],
        ['Navigation', 'Background', treatment.navigationBackground],
        ['Navigation', 'Border', treatment.navigationBorder],
        ['Navigation', 'Shadow', treatment.navigationShadow],
        ['Primary action', 'Background', theme.primaryColor],
        ['Primary action', 'Foreground', tokens.accentForeground],
        ['Primary action', 'Border', treatment.actionBorder],
        ['Primary action', 'Radius', `${theme.cornerRadius}px`],
        ['Primary action', 'Shadow', treatment.actionShadow],
      ],
    ),
    `Navigation radius: ${treatment.navigationRadius}px.`,
    bulletList(treatment.notes),
    'Local component color overrides take precedence over this base treatment. Preserve navigation placement and composition when applying them. Shadow None disables every configured website shadow, including raised, inset, and hard shadows.',
  ]);
}
