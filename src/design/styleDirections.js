/** Defines five independent visual systems and the guidance shared by their preview and Markdown. */
import { defaultSystemStyles } from './systemStyleOptions';
import { fontOptions } from './fontOptions';
import { getAppearanceTokens } from './appearanceTokens';

export const styleDirections = {
  minimalism: {
    label: 'Minimalism',
    description: 'Quiet type, narrow columns',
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
    border: 0,
    shadow: 'surfaceShadow',
    surfaceUse: 'Media backgrounds. Keep supporting rows on Background.',
    layout:
      'Center a narrow reading column. Align headings, paragraphs and supporting rows to its left edge. Let wide tables or media extend beyond it when needed.',
    responsive:
      'On narrow screens, reduce the outer margins first and stack related groups in reading order.',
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
    surfaceUse: 'Base for media tints. Keep reading columns on Background.',
    textUse:
      'Headings, body copy and labels on Background or Surface. Also use for navigation and headline rules.',
    layout:
      'Let the headline span the reading area. Give the main story a wide column and place related notes in a narrower one when present. Keep captions with their media.',
    responsive:
      'On narrow screens, use one column and move each note below the passage it explains.',
  },
  utilitarian: {
    label: 'Utilitarian',
    description: 'Compact groups, clear labels',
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
    surfaceUse: 'Navigation, heading area and data panels.',
    paddedGroup: 'data panels',
    layout:
      'Keep controls beside the content they change. Align labels, values and actions in stable columns so readers can compare rows.',
    responsive:
      'On narrow screens, stack each label with its value and keep its action in the same group.',
  },
  brutalism: {
    label: 'Neobrutalism',
    description: 'Ink outlines, bold shadows',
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
    surfaceUse: 'Outlined panels and secondary action fills.',
    paddedGroup: 'outlined panels',
    layout:
      'Anchor the layout with a bold heading and one dominant block. Place smaller supporting blocks alongside it, with clear space between outlines.',
    responsive:
      'On narrow screens, stack blocks by priority and keep their outlines inside the margins.',
  },
  bento: {
    label: 'Bento',
    description: 'Tiles in a mixed-size grid',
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
    border: 0,
    shadow: 'surfaceShadow',
    surfaceUse: 'Navigation, heading tile and supporting tiles.',
    paddedGroup: 'tiles',
    layout:
      'When content forms distinct groups, use a mixed-span grid. Give the primary task the largest tile. Align smaller tiles to the same grid and keep each action with its content.',
    responsive:
      'Let wide forms or tables span the grid. Switch to one column in reading order when tiles become too narrow.',
  },
};

export const styleIds = Object.keys(styleDirections);

export function getStyleDefaults(styleId) {
  const direction = styleDirections[styleId];
  return {
    ...defaultSystemStyles,
    ...direction.defaults,
    ...direction.colors,
    principles: [...(direction.defaults.principles ?? [])],
  };
}

export function resolveStyle(styleId, systemStyles) {
  const direction = styleDirections[styleId];
  const appearance = getAppearanceTokens(systemStyles);
  const densityOffset = systemStyles.density === 'compact' ? -4 : 0;
  const titleSize = Math.round(systemStyles.baseFontSize * direction.type.scale);
  return {
    ...direction,
    ...appearance,
    type: {
      ...direction.type,
      weight: fontOptions[systemStyles.fontFamily].headingWeight ?? direction.type.weight,
    },
    bodyFamily: direction.bodyFont ? fontOptions[direction.bodyFont].family : appearance.fontFamily,
    bodyLabel: direction.bodyFont ? fontOptions[direction.bodyFont].label : appearance.fontLabel,
    space: Object.fromEntries(
      Object.entries(direction.space).map(([name, value]) => [name, value + densityOffset]),
    ),
    surfaceShadow: appearance.shadows[direction.shadow],
    titleSize,
    narrowTitleSize: (titleSize * 64) / 100,
    controlRadius: Math.min(systemStyles.cornerRadius, 10),
  };
}
