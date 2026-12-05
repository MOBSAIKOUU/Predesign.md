/** Defines the web platform's navigation, content collection, and activity regions without allowing structural changes. */
import { defaultSystemStyles } from '../../design/systemStyleOptions';

export const platformTemplate = {
  id: 'platform',
  label: 'Web platform',
  shortLabel: 'Platform',
  category: 'Web platform',
  description: 'Collections and team activity.',
  previewFrame: 'macos',
  version: 1,
  defaultSystemStyles,
  variantDescriptions: {
    'platform-navigation': {
      default:
        'Show the brand, navigation links, search and notification icons, and profile avatar.',
      minimal: 'Hide the search and notification icons; retain the brand, navigation, and avatar.',
    },
    'platform-header': {
      default: 'Use 29px padding around the introduction banner.',
      compact:
        'Use 19px vertical and 29px horizontal banner padding, subject to narrow-container rules.',
    },
    'platform-primary-button': {
      filled:
        'Fill with the effective accent color and derive a contrasting foreground unless explicitly overridden.',
      outline: 'Use a transparent background with a 1px accent border and accent-colored text.',
    },
    'platform-content': {
      cards:
        'Use surface-colored collection cards with borders, rounded corners, and the selected shadow.',
      minimal: 'Remove card backgrounds, borders, and shadows while retaining covers and content.',
    },
    'platform-activity': {
      default: 'Use 23px bottom spacing between desktop activity entries.',
      compact: 'Reduce activity-entry bottom spacing to 13px.',
    },
  },
  sampleContent: {
    collectionCounts: ['12 items', '8 items', '16 items'],
    collectionCategories: ['IDENTITY', 'EXPERIENCE', 'INSPIRATION'],
    activity: [
      'Alex added 3 new ideas to Brand essentials',
      'You started Digital spaces',
      'Leah added inspiration to Small details',
    ],
  },
  layoutRules: [
    'Use a full-width 65px top navigation bar with brand on the left, navigation in the middle, and utility controls on the right.',
    'Use 32px horizontal content padding and an introduction banner with 29px padding, a heading, description, and primary button.',
    'Below the banner, use a flexible three-card collection grid alongside a 180px activity region, separated by a 25px gap.',
    'At content widths below 780px, place activity below collections; below 520px, use a single collection column.',
    'Use abstract geometric collection covers: layered paper, concentric architectural rings, and rounded clay-like forms.',
  ],
  sections: [
    {
      id: 'platform-navigation',
      label: 'Platform navigation',
      description: 'Brand and fixed navigation links.',
    },
    {
      id: 'platform-header',
      label: 'Page introduction',
      description: 'Heading, description, and primary action.',
    },
    {
      id: 'platform-content',
      label: 'Collection cards',
      description: 'Three fixed collection cards.',
    },
    {
      id: 'platform-activity',
      label: 'Activity feed',
      description: 'A fixed recent activity region.',
    },
  ],
  elements: [
    {
      id: 'platform-navigation',
      label: 'Platform navigation',
      description: 'Brand and navigation labels.',
      kind: 'navigation',
      defaultText: { brand: 'Forma', item1: 'Discover', item2: 'Collections', item3: 'Activity' },
      supportedVariants: ['default', 'minimal'],
      defaultVariant: 'default',
    },
    {
      id: 'platform-header',
      label: 'Page heading',
      description: 'The introduction to your workspace.',
      kind: 'heading',
      defaultText: {
        heading: 'Collections',
        description: 'Organize content and follow team updates.',
      },
      supportedVariants: ['default', 'compact'],
      defaultVariant: 'default',
    },
    {
      id: 'platform-primary-button',
      label: 'Primary button',
      description: 'The main collection action.',
      kind: 'button',
      defaultText: { label: 'New collection' },
      supportedVariants: ['filled', 'outline'],
      defaultVariant: 'filled',
    },
    {
      id: 'platform-content',
      label: 'Collection cards',
      description: 'The collection grid and its heading.',
      kind: 'cards',
      defaultText: {
        heading: 'Your collections',
        card1: 'Brand essentials',
        card2: 'Digital spaces',
        card3: 'Small details',
      },
      supportedVariants: ['cards', 'minimal'],
      defaultVariant: 'cards',
    },
    {
      id: 'platform-activity',
      label: 'Recent activity',
      description: 'The activity region and its labels.',
      kind: 'list',
      defaultText: { heading: 'Recent activity', description: 'Latest team updates.' },
      supportedVariants: ['default', 'compact'],
      defaultVariant: 'default',
    },
  ],
  responsiveRules: [
    'Preserve navigation, introduction, collections, and activity in order.',
    'Wrap collection cards from three columns to one as the content container narrows.',
    'Stack activity below collections at narrow widths.',
  ],
};
