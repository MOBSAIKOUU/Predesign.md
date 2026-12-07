/** Defines shared materials and appearance defaults, independently from family geometry. */
export const designStyles = {
  minimalism: {
    id: 'minimalism',
    label: 'Minimalism',
    description: 'Quiet surfaces, generous space, and restrained dividers.',
    systemStyles: {
      cornerRadius: 2,
      density: 'comfortable',
      shadow: 'none',
    },
    materialRules: [
      'Use open space and fine separators instead of decorated cards.',
      'Keep navigation quiet and headings clear; use the configured typeface.',
    ],
  },
  flat: {
    id: 'flat',
    label: 'Flat Design',
    description: 'Solid color blocks and direct, unembellished controls.',
    systemStyles: {
      cornerRadius: 4,
      density: 'comfortable',
      shadow: 'none',
    },
    materialRules: [
      'Use solid semantic colors with simple borders and no material shadow.',
      'Use the accent as a clear active-state and action signal.',
    ],
  },
  glass: {
    id: 'glass',
    label: 'Glassmorphism',
    description: 'Translucent panels layered over a softly tinted canvas.',
    systemStyles: {
      cornerRadius: 16,
      density: 'comfortable',
      shadow: 'soft',
    },
    materialRules: [
      'Layer translucent surface-color panels over a softly accent-tinted background.',
      'Use limited backdrop blur and fine borders; retain readable foreground colors.',
    ],
  },
  neumorphism: {
    id: 'neumorphism',
    label: 'Neumorphism',
    description: 'Soft raised panels and inset controls on a tonal canvas.',
    systemStyles: {
      cornerRadius: 18,
      density: 'comfortable',
      shadow: 'elevated',
    },
    materialRules: [
      'Blend panels toward the background and use paired directional raised shadows.',
      'Use inset navigation with explicit text, borders and active-state contrast.',
    ],
  },
  bento: {
    id: 'bento',
    label: 'Bento Grid',
    description: 'Mixed-size tiles with a clear visual hierarchy.',
    systemStyles: {
      cornerRadius: 14,
      density: 'comfortable',
      shadow: 'none',
    },
    materialRules: [
      'Use the specified mixed tile spans rather than a uniform card grid.',
      'Keep tile gutters consistent and group content by importance.',
    ],
  },
  brutalism: {
    id: 'brutalism',
    label: 'Neubrutalism',
    description: 'Heavy outlines, offset shadows, and assertive blocks.',
    systemStyles: {
      cornerRadius: 0,
      density: 'comfortable',
      shadow: 'elevated',
    },
    materialRules: [
      'Use strong solid outlines and hard offset shadows with the configured colors.',
      'Keep typography assertive and blocks visibly separated; avoid blur.',
    ],
  },
  editorial: {
    id: 'editorial',
    label: 'Editorial',
    description: 'Reading-led columns, typographic hierarchy, and rules.',
    systemStyles: {
      cornerRadius: 0,
      density: 'comfortable',
      shadow: 'none',
    },
    materialRules: [
      'Use strong heading hierarchy, thin rules and restrained panel decoration.',
      'Give the primary reading column more space than supporting information.',
    ],
  },
  technical: {
    id: 'technical',
    label: 'Technical',
    description: 'Compact utility rows, precise dividers, and sharp panels.',
    systemStyles: {
      cornerRadius: 2,
      density: 'compact',
      shadow: 'none',
    },
    materialRules: [
      'Use compact utility rows, sharp panel boundaries, and aligned metadata.',
      'Keep the configured typeface and emphasize tabular structure over decoration.',
    ],
  },
  rounded: {
    id: 'rounded',
    label: 'Rounded',
    description: 'Generous curves, pill navigation, and comfortable groups.',
    systemStyles: {
      cornerRadius: 24,
      density: 'comfortable',
      shadow: 'soft',
    },
    materialRules: [
      'Use the configured generous corner radius and pill-like navigation.',
      'Group related content with ample internal space and clear action targets.',
    ],
  },
  studio: {
    id: 'studio',
    label: 'Studio Contrast',
    description: 'Bold panel divisions and a strong contrasting navigation rail.',
    systemStyles: {
      cornerRadius: 6,
      density: 'comfortable',
      shadow: 'none',
    },
    materialRules: [
      'Use a strong text-color navigation region with inverse background-color labels.',
      'Emphasize large panel divisions and the featured content area.',
    ],
  },
};
