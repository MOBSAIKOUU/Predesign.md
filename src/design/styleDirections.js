/** Defines five independent visual systems and the guidance shared by their preview and Markdown. */
import { defaultSystemStyles } from './systemStyleOptions';
import { fontOptions } from './fontOptions';
import { getAppearanceTokens } from './appearanceTokens';

export const styleDirections = {
  minimalism: {
    label: 'Minimalism',
    description: 'Quiet type and a narrow reading column',
    colors: {
      primaryColor: '#4e4941',
      backgroundColor: '#f5f2ed',
      surfaceColor: '#ebe6dc',
      textColor: '#2c2924',
      mutedColor: '#615c55',
      borderColor: '#d8d0c3',
    },
    defaults: { fontFamily: 'inter', baseFontSize: 15, cornerRadius: 4, shadow: 'none' },
    type: { weight: 560, scale: 2.6, lineHeight: 1.28, tracking: '-0.04em' },
    space: { gap: 24, inset: 32, padding: 16 },
    border: 1,
    shadow: 'surfaceShadow',
    layout:
      'Center a restrained reading column for introductions and text-led pages. Align navigation, headings, and supporting rows to its left edge. Allow project media and data to use a wider measure when their content needs it.',
    components:
      'Use modest sans-serif headings, generous space between sections, quiet link-style secondary actions, and flat neutral media surfaces. Use thin rules only where adjacent groups need separation.',
  },
  editorial: {
    label: 'Editorial',
    description: 'Serif headlines and ruled columns',
    colors: {
      primaryColor: '#874f42',
      backgroundColor: '#f6efe5',
      surfaceColor: '#eee2d2',
      textColor: '#332821',
      mutedColor: '#66574d',
      borderColor: '#cab7a6',
    },
    defaults: { fontFamily: 'playfair-display', cornerRadius: 0, shadow: 'none' },
    bodyFont: 'inter',
    type: { weight: 600, scale: 5.8, lineHeight: 1.3, tracking: '-0.045em' },
    space: { gap: 28, inset: 36, padding: 20 },
    border: 1,
    shadow: 'surfaceShadow',
    layout:
      'Organize long-form content around a dominant reading column and a narrower supporting column when space allows. Keep reading lines comfortable and use horizontal rules to establish the next section.',
    components:
      'Set display headings apart from quiet body type. Use ruled sections and understated secondary controls. Place the accent on a short rule, selected state, or primary action.',
  },
  utilitarian: {
    label: 'Utilitarian',
    description: 'Legible type and functional groups',
    colors: {
      primaryColor: '#4f6354',
      backgroundColor: '#eaeae2',
      surfaceColor: '#f5f4ec',
      textColor: '#2a3029',
      mutedColor: '#596055',
      borderColor: '#a9ada1',
    },
    defaults: {
      fontFamily: 'roboto',
      baseFontSize: 14,
      cornerRadius: 2,
      density: 'compact',
      shadow: 'none',
    },
    type: { weight: 700, scale: 2.5, lineHeight: 1.28, tracking: '-0.02em' },
    space: { gap: 16, inset: 28, padding: 16 },
    border: 1,
    shadow: 'surfaceShadow',
    layout:
      'Align labels, values, and controls to predictable columns. Put the primary task first and group its supporting information next to it when space allows. Stack groups in task order on narrow screens.',
    components:
      'Use a clear sans-serif with restrained weights, regular control heights, and visible rules between rows. Use neutral panel surfaces and reserve the accent for a primary action, selected state, or useful status.',
  },
  brutalism: {
    label: 'Neobrutalism',
    description: 'Pastel fills, ink outlines, hard shadows',
    colors: {
      primaryColor: '#d4a580',
      backgroundColor: '#f5ece2',
      surfaceColor: '#fdf8ef',
      textColor: '#292620',
      mutedColor: '#61564d',
      borderColor: '#3d342d',
    },
    defaults: { fontFamily: 'montserrat', cornerRadius: 5, shadow: 'soft' },
    bodyFont: 'inter',
    type: { weight: 760, scale: 4.9, lineHeight: 1.3, tracking: '-0.055em' },
    space: { gap: 24, inset: 32, padding: 24 },
    border: 2,
    shadow: 'hardShadow',
    layout:
      'Give the display heading room to lead, then group cards and controls in clearly bounded blocks. Let the most important block establish the scale, then stack supporting groups in priority order on narrow screens.',
    components:
      'Pair pale surfaces with bold geometric headings and consistent dark outlines. Use a solid accent fill for the primary control and a light fill for its secondary variant. Where elevation is enabled, use a crisp, unblurred offset on the cards and controls.',
  },
  bento: {
    label: 'Bento',
    description: 'Mixed-span tiles with distinct roles',
    colors: {
      primaryColor: '#566781',
      backgroundColor: '#edebe5',
      surfaceColor: '#f8f5ef',
      textColor: '#2c2c29',
      mutedColor: '#5d605a',
      borderColor: '#d8d2c7',
    },
    defaults: { fontFamily: 'inter', cornerRadius: 18, shadow: 'soft' },
    type: { weight: 680, scale: 4.1, lineHeight: 1.3, tracking: '-0.055em' },
    space: { gap: 16, inset: 28, padding: 20 },
    border: 1,
    shadow: 'surfaceShadow',
    layout:
      'Use a mixed-span grid in which each tile has a specific job. Give image-led or high-priority content a large footprint, pair it with a quieter reading tile, and give smaller actions and supporting details compact cells. Preserve reading order when the grid stacks.',
    components:
      'Keep gutters, corner treatments, and inner padding consistent. Vary the balance of media and text between tiles. Reserve the accent for a key tile or action and keep nearby panels quieter.',
  },
};

export const styleIds = Object.keys(styleDirections);

export function getStyleDefaults(styleId) {
  const direction = styleDirections[styleId];
  return {
    ...defaultSystemStyles,
    ...direction.defaults,
    ...direction.colors,
  };
}

export function resolveStyle(styleId, systemStyles) {
  const direction = styleDirections[styleId];
  const appearance = getAppearanceTokens(systemStyles);
  const densityOffset = systemStyles.density === 'compact' ? -4 : 0;
  return {
    ...direction,
    ...appearance,
    bodyFamily: direction.bodyFont ? fontOptions[direction.bodyFont].family : appearance.fontFamily,
    bodyLabel: direction.bodyFont ? fontOptions[direction.bodyFont].label : appearance.fontLabel,
    space: Object.fromEntries(
      Object.entries(direction.space).map(([name, value]) => [name, value + densityOffset]),
    ),
    surfaceShadow: appearance.shadows[direction.shadow],
    titleSize: Math.round(systemStyles.baseFontSize * direction.type.scale),
    controlRadius: Math.min(systemStyles.cornerRadius, 10),
  };
}
