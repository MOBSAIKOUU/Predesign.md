/** Describes the dashboard's fixed sections, editable text, and supported visual variants. Its React markup lives in DashboardPreview.jsx. */
import { defaultSystemStyles } from '../../design/systemStyleOptions';
import { dashboardSampleContent } from './dashboardSampleContent';

export const dashboardTemplate = {
  id: 'dashboard',
  label: 'Management dashboard',
  shortLabel: 'Dashboard',
  category: 'Management system',
  description: 'A clear home for data, projects, and everyday work.',
  previewFrame: 'macos',
  version: 1,
  defaultSystemStyles,
  sampleContent: dashboardSampleContent,
  variantDescriptions: {
    'dashboard-sidebar': {
      default:
        'Use 15px horizontal sidebar padding on desktop, with the declared narrower-container adjustments.',
      compact: 'Use 9px horizontal sidebar padding while preserving all navigation items.',
    },
    'dashboard-header': {
      default: 'Show the search prompt, notification icon, and profile presentation.',
      minimal: 'Hide the search prompt; retain the breadcrumb, notification icon, and profile.',
    },
    'dashboard-title': {
      default: 'Use a heading size of 1.65 times the base font size.',
      compact: 'Reduce the heading size to 1.3 times the base font size.',
    },
    'dashboard-primary-button': {
      filled:
        'Fill with the effective accent color and derive a contrasting foreground unless explicitly overridden.',
      outline: 'Use a transparent background with a 1px accent border and accent-colored text.',
    },
    'dashboard-metrics': {
      cards:
        'Give each metric card the effective surface color, border, radius, and selected shadow.',
      minimal:
        'Remove metric-card backgrounds, borders, and shadows. Preserve the line-chart card.',
    },
    'dashboard-table': {
      comfortable: 'Use 10px vertical table-cell padding.',
      compact: 'Use 6px vertical table-cell padding while retaining all rows and columns.',
    },
  },
  layoutRules: [
    'Use a two-column desktop layout with a 175px sidebar and a flexible main region.',
    'Use a 54px top bar, 25px main-content padding, and a heading/action row above the metrics.',
    'Arrange four metric cards in equal columns with 10px gaps; place the weekly line-chart card below them.',
    'Place the project table below the chart, with project name, status, team, and progress columns.',
    'At content widths below 820px, use a 145px sidebar; below 640px use a 125px sidebar and two metric columns; below 420px use a 95px sidebar.',
  ],
  sections: [
    {
      id: 'dashboard-sidebar',
      label: 'Workspace sidebar',
      description: 'Brand and fixed primary navigation.',
    },
    {
      id: 'dashboard-header',
      label: 'Top navigation',
      description: 'Search, notifications, and account presentation.',
    },
    {
      id: 'dashboard-metrics',
      label: 'Summary cards',
      description: 'Four fixed performance metrics and their trends.',
    },
    {
      id: 'dashboard-table',
      label: 'Recent projects',
      description: 'A project table with status, members, and progress.',
    },
  ],
  elements: [
    {
      id: 'dashboard-sidebar',
      label: 'Sidebar',
      description: 'Brand and navigation labels.',
      kind: 'navigation',
      defaultText: {
        brand: 'Acme',
        workspace: 'Workspace',
        item1: 'Overview',
        item2: 'Analytics',
        item3: 'Projects',
        item4: 'Team',
        item5: 'Settings',
      },
      supportedVariants: ['default', 'compact'],
      defaultVariant: 'default',
    },
    {
      id: 'dashboard-header',
      label: 'Top navigation',
      description: 'The utility bar above your page.',
      kind: 'header',
      defaultText: { search: 'Search anything...' },
      supportedVariants: ['default', 'minimal'],
      defaultVariant: 'default',
    },
    {
      id: 'dashboard-title',
      label: 'Page heading',
      description: 'Give this page a name and a short introduction.',
      kind: 'heading',
      defaultText: { heading: 'Overview', description: 'Workspace metrics and recent projects.' },
      supportedVariants: ['default', 'compact'],
      defaultVariant: 'default',
    },
    {
      id: 'dashboard-primary-button',
      label: 'Primary button',
      description: 'Your page’s main action.',
      kind: 'button',
      defaultText: { label: 'Create report' },
      supportedVariants: ['filled', 'outline'],
      defaultVariant: 'filled',
    },
    {
      id: 'dashboard-metrics',
      label: 'Summary cards',
      description: 'The appearance of the four metric cards.',
      kind: 'cards',
      defaultText: { heading: 'Workspace performance' },
      supportedVariants: ['cards', 'minimal'],
      defaultVariant: 'cards',
    },
    {
      id: 'dashboard-table',
      label: 'Projects table',
      description: 'The project list and its section labels.',
      kind: 'table',
      defaultText: { heading: 'Recent projects', action: 'View all projects' },
      supportedVariants: ['comfortable', 'compact'],
      defaultVariant: 'comfortable',
    },
  ],
  responsiveRules: [
    'Keep sidebar, header, summary cards, and projects in the stated order.',
    'At narrower content widths, reduce the sidebar width and wrap metric cards to two columns.',
    'Allow the data table to scroll within its own region instead of widening the page.',
  ],
};
