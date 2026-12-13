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
    border: 1,
    shadow: 'surfaceShadow',
    layout:
      'Lead with one left-aligned reading column. Use space and type size to separate groups, with a thin rule only where the boundary would otherwise be unclear.',
    components:
      'Give the primary action a solid fill. Style secondary actions like text links while retaining their button or link semantics. Leave supporting rows unboxed. Let wide tables or media extend beyond the reading column when needed.',
    responsive:
      'Avoid nested panels and decorative backgrounds. On small screens, reduce the outer inset before shrinking the text.',
    visualCheck:
      'The heading, first paragraph and supporting rows share a starting edge. The main action is easy to find without a surrounding card.',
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
      'Give the lead headline the strongest change in scale. Pair a wide reading column with a narrower column for related context only when the content warrants it.',
    components:
      'Use a horizontal rule to introduce a section. Keep captions close to their media and secondary actions inline with the text they affect.',
    responsive:
      'Avoid a grid of equally prominent stories. On narrow screens, move supporting notes after their related passage and let headlines wrap.',
    visualCheck:
      'The lead is clear before you read the copy. Rules and type scale still separate sections when the columns stack.',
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
    layout:
      'Put the working controls next to the content they change. Align labels, values and actions in stable columns so users can compare rows at a glance.',
    components:
      'Use consistent control heights, visible row separators and tabular figures for comparable numbers. Keep the current selection distinct from hover and keyboard focus.',
    responsive:
      'Avoid oversized introductions and separate cards for every field. When space runs out, stack each label with its value and keep its action nearby.',
    visualCheck:
      'A user can scan down one column, identify the selected item and act on it without losing the row context.',
  },
  brutalism: {
    label: 'Neobrutalism',
    description: 'Pastels, ink outlines, bold shadows',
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
      'Anchor the composition with a bold heading and one dominant outlined block. Use smaller bounded groups for supporting content.',
    components:
      'Carry the same outline weight across panels and buttons. Fill the primary action with Accent and secondary actions with Surface. Keep pressed and focused controls visibly distinct.',
    responsive:
      'Avoid gradients, blurred elevation and decorative stickers. Stack blocks by priority on narrow screens and leave room for the outlines.',
    visualCheck:
      'The primary block and action stand out by weight and fill. Outlines stay visible at the edges and controls remain distinct without relying on shadows.',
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
    border: 1,
    shadow: 'surfaceShadow',
    layout:
      'Build a mixed-span grid around the most important task or content. Give it the largest tile. Group related supporting information into smaller tiles with shared edges.',
    components:
      'Keep gutters consistent and align content to the same inner inset. Put each action in the tile it affects. Let a long form or table span the available width.',
    responsive:
      'Avoid equal-size card walls, tiles inside tiles and filler added to complete a row. Collapse to one column in reading order when a tile becomes too narrow for its content.',
    visualCheck:
      'Tile size reflects priority. Each tile has one clear purpose, and keyboard order follows the visible sequence after the grid stacks.',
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
