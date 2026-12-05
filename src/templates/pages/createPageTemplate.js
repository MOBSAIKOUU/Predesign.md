/** Adds shared editable regions and supported variants to each public-page definition without deciding its distinct content layout. */
import { defaultSystemStyles } from '../../design/systemStyleOptions';

export function createPageTemplate(definition) {
  const {
    id,
    label,
    category,
    description,
    brand,
    navigation,
    heading,
    descriptionText,
    action,
    contentHeading,
    items,
    layoutRules,
  } = definition;
  const elementId = (part) => `${id}-${part}`;

  return {
    id,
    label,
    shortLabel: label,
    category,
    description,
    previewFrame: 'macos',
    version: 1,
    defaultSystemStyles,
    sampleContent: { items },
    layoutRules: [
      ...layoutRules,
      'Use 32px horizontal page padding, 40px vertical introduction padding, and 32px vertical content padding. Use 18px horizontal page padding below 600px content width.',
      'Below 600px content width, stack the hero and all content cards into one column without changing their order. Wrap navigation links as necessary.',
    ],
    sections: [
      {
        id: elementId('navigation'),
        label: 'Site navigation',
        description: 'Brand and three fixed navigation destinations.',
      },
      {
        id: elementId('heading'),
        label: 'Page introduction',
        description: 'Heading, description, and primary action.',
      },
      {
        id: elementId('content'),
        label: contentHeading,
        description: 'Three fixed content items in the specified layout.',
      },
      { id: elementId('footer'), label: 'Site footer', description: 'Brand and footer text.' },
    ],
    elements: [
      {
        id: elementId('navigation'),
        label: 'Site navigation',
        description: 'Brand and navigation labels.',
        kind: 'navigation',
        defaultText: { brand, item1: navigation[0], item2: navigation[1], item3: navigation[2] },
        supportedVariants: ['default', 'minimal'],
        defaultVariant: 'default',
      },
      {
        id: elementId('heading'),
        label: 'Page heading',
        description: 'Heading and short introduction.',
        kind: 'heading',
        defaultText: { heading, description: descriptionText },
        supportedVariants: ['default', 'compact'],
        defaultVariant: 'default',
      },
      {
        id: elementId('primary-button'),
        label: 'Primary button',
        description: 'The main page action.',
        kind: 'button',
        defaultText: { label: action },
        supportedVariants: ['filled', 'outline'],
        defaultVariant: 'filled',
      },
      {
        id: elementId('content'),
        label: 'Content cards',
        description: 'Section heading and three item titles.',
        kind: 'cards',
        defaultText: {
          heading: contentHeading,
          item1: items[0].title,
          item2: items[1].title,
          item3: items[2].title,
        },
        supportedVariants: ['cards', 'minimal'],
        defaultVariant: 'cards',
      },
      {
        id: elementId('footer'),
        label: 'Site footer',
        description: 'Footer brand and supporting text.',
        kind: 'footer',
        defaultText: { brand, caption: 'Contact / Privacy / Terms' },
        supportedVariants: ['default', 'compact'],
        defaultVariant: 'default',
      },
    ],
    variantDescriptions: {
      [elementId('navigation')]: {
        default: 'Use a surface-colored navigation bar with a bottom border.',
        minimal:
          'Use a transparent navigation bar without the bottom border; retain all destinations.',
      },
      [elementId('heading')]: {
        default: 'Use the introduction proportions specified in the layout rules.',
        compact:
          'Reduce the introduction heading to 1.8 times the base font size; retain its description and action.',
      },
      [elementId('primary-button')]: {
        filled:
          'Fill with the effective accent color and use a contrasting foreground unless explicitly overridden.',
        outline: 'Use a transparent background with a 1px accent border and accent-colored text.',
      },
      [elementId('content')]: {
        cards:
          'Use surface-colored cards with the selected border, radius, shadow, and density padding.',
        minimal: 'Remove card backgrounds, borders, and shadows while retaining covers and text.',
      },
      [elementId('footer')]: {
        default: 'Use 24px vertical footer padding and a top border.',
        compact: 'Reduce vertical footer padding to 12px; retain all footer text and its border.',
      },
    },
    responsiveRules: [
      'Keep navigation, introduction, content, and footer visible in this order.',
      'Use the content container width for the 600px breakpoint, not the surrounding editor viewport.',
      'Stack columns and wrap long labels without horizontal page scrolling. Keep decorative artwork within its card.',
    ],
  };
}
