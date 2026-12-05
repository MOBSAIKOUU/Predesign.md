/** Defines a fixed mobile app-style screen, its editable labels, and its iOS presentation context. */
import { defaultSystemStyles } from '../../design/systemStyleOptions';

export const mobileTemplate = {
  id: 'mobile',
  label: 'Mobile app',
  shortLabel: 'Mobile app',
  category: 'Mobile interface',
  description: 'An everyday companion, framed for a smaller screen.',
  previewFrame: 'ios',
  version: 1,
  defaultSystemStyles,
  variantDescriptions: {
    'mobile-header': {
      default: 'Use a heading size of 1.9 times the base font size.',
      compact: 'Reduce the heading size to 1.5 times the base font size.',
    },
    'mobile-summary': {
      cards:
        'Use a surface-colored summary card with a border, rounded corners, and the selected shadow.',
      minimal:
        'Remove the summary background, border, and shadow while retaining its content and action.',
    },
    'mobile-primary-button': {
      filled:
        'Fill with the effective accent color and derive a contrasting foreground unless explicitly overridden.',
      outline: 'Use a transparent background with a 1px accent border and accent-colored text.',
    },
    'mobile-list': {
      default: 'Use 10px vertical padding for each activity row.',
      compact: 'Reduce activity-row vertical padding to 6px.',
    },
    'mobile-navigation': {
      default: 'Show all four navigation icons with 6px captions.',
      minimal: 'Keep all four icons and reduce their captions to 5px.',
    },
  },
  sampleContent: {
    streak: '7 days',
    completion: '3 of 5',
    activityDetails: ['5 min · Reflection', '12 min · Focus session', '8 min · Evening review'],
    dailyNote: '2 daily goals remaining',
  },
  layoutRules: [
    'Use a single-column phone content region with 20px horizontal padding; the reference phone frame is 342px wide.',
    'Place the greeting first, followed by a summary card with a 92px circular progress graphic and the primary action.',
    'Follow with three fixed activity rows, a short daily note, and four evenly spaced bottom navigation destinations.',
    'Keep status-bar and home-indicator framing separate from the editable page; a real iOS host must apply appropriate safe-area insets.',
  ],
  sections: [
    { id: 'mobile-header', label: 'App header', description: 'Greeting and profile presentation.' },
    {
      id: 'mobile-summary',
      label: 'Summary card',
      description: 'A daily progress summary and primary action.',
    },
    { id: 'mobile-list', label: 'Content list', description: 'Three fixed daily activity items.' },
    {
      id: 'mobile-navigation',
      label: 'Bottom navigation',
      description: 'Four fixed navigation destinations.',
    },
  ],
  elements: [
    {
      id: 'mobile-header',
      label: 'App heading',
      description: 'A greeting and page title.',
      kind: 'heading',
      defaultText: {
        greeting: 'MONDAY, OCTOBER 21',
        heading: 'Today',
        description: 'Daily goals and activities.',
      },
      supportedVariants: ['default', 'compact'],
      defaultVariant: 'default',
    },
    {
      id: 'mobile-summary',
      label: 'Summary card',
      description: 'The daily summary labels.',
      kind: 'cards',
      defaultText: {
        heading: 'Daily progress',
        description: 'Your activity summary.',
        value: '3 of 5',
        caption: 'daily goals completed',
      },
      supportedVariants: ['cards', 'minimal'],
      defaultVariant: 'cards',
    },
    {
      id: 'mobile-primary-button',
      label: 'Primary button',
      description: 'The main mobile action.',
      kind: 'button',
      defaultText: { label: 'Continue activity' },
      supportedVariants: ['filled', 'outline'],
      defaultVariant: 'filled',
    },
    {
      id: 'mobile-list',
      label: 'Daily activities',
      description: 'The list heading and activity labels.',
      kind: 'list',
      defaultText: {
        heading: 'Activities',
        item1: 'Morning reflection',
        item2: 'Find your focus',
        item3: 'An evening unwind',
      },
      supportedVariants: ['default', 'compact'],
      defaultVariant: 'default',
    },
    {
      id: 'mobile-navigation',
      label: 'Bottom navigation',
      description: 'The four navigation labels.',
      kind: 'navigation',
      defaultText: { item1: 'Today', item2: 'Explore', item3: 'Progress', item4: 'You' },
      supportedVariants: ['default', 'minimal'],
      defaultVariant: 'default',
    },
  ],
  responsiveRules: [
    'Use the available phone content width without horizontal scrolling.',
    'Respect top and bottom safe areas in a real iOS-hosted environment.',
    'Keep bottom navigation after the content list and reserve space for the home indicator.',
    'The phone outline and simulated status bar are reference framing, not website components.',
  ],
};
