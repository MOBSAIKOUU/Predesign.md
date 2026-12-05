/** Defines practical development guidance, including credited third-party adaptations. Existing pack IDs remain valid for saved designs. */
import { guidanceSources } from './guidanceSources';
const allTemplates = [
  'dashboard',
  'platform',
  'mobile',
  'landing',
  'storefront',
  'portfolio',
  'editorial',
];

export const coreGuidance = [
  'Preserve the configured hierarchy, section order, text, and explicit design values. Use system defaults unless a component override is specified.',
  'Use semantic HTML, descriptive labels, visible keyboard focus, and adequate text/background contrast. Do not communicate status through color alone.',
  'Provide understandable loading, empty, error, and disabled states where implementation requires them. These states are guidance unless explicitly shown in the preview.',
  'Keep interaction targets usable and respect reduced-motion preferences. Treat sample data as illustrative, not as a business or backend requirement.',
];

export const guidancePacks = [
  {
    id: 'avoid-generic',
    name: 'UI design review',
    description: 'Audit spacing, hierarchy, copy, and visual details.',
    compatibleTemplateIds: allTemplates,
    version: 2,
    source: guidanceSources.unslop,
    instructions: [
      'Inspect the rendered page before changing it. Identify concrete problems and their locations; preserve the configured structure, content, palette, and typeface.',
      'Review spacing, color, icons, copy, typography, layout, details, visuals, and motion in that order. Apply only corrections compatible with the explicit design values.',
      'Keep surrounding controls restrained and emphasize useful product content. Remove decorative effects, redundant icons, and unsupported claims rather than adding generic embellishment.',
      'Render again after corrections and compare against the audit. Keep already effective choices; report remaining issues with specific recommendations.',
    ],
  },
  {
    id: 'design-system',
    name: 'Design system implementation',
    description: 'Reusable tokens and documented component rules.',
    compatibleTemplateIds: allTemplates,
    version: 1,
    source: guidanceSources.awesomeDesignMd,
    instructions: [
      'Implement the specified colors, typography, spacing, radius, and shadows as semantic design tokens. Keep component overrides explicit rather than scattering duplicate values.',
      'Document component anatomy, visual variants, interaction states, and responsive rules alongside their implementation. Reuse the same token roles across future pages.',
      'Describe the implemented visual system in a project DESIGN.md with token values, usage rules, and component examples. Use this brief as the authority; do not copy another product’s brand or replace configured values.',
    ],
  },
  {
    id: 'typography',
    name: 'Typography & design tokens',
    description: 'Type scales, consistent weights, and font loading.',
    compatibleTemplateIds: allTemplates,
    version: 2,
    instructions: [
      'Use the selected font family and base size. Establish a restrained heading scale, readable line lengths, and consistent vertical rhythm.',
      'Use weight and spacing deliberately. Preserve edited wording and allow long labels to wrap without overlapping controls.',
      'Load only required font faces with fallback stacks. Keep text visible during loading and verify long content at narrow widths.',
    ],
  },
  {
    id: 'accessibility',
    name: 'Accessibility & keyboard support',
    description: 'Semantic controls, focus, labels, and contrast.',
    compatibleTemplateIds: allTemplates,
    version: 1,
    instructions: [
      'Prefer native controls and semantic landmarks. Provide accessible names and associate instructions and validation messages with the relevant controls.',
      'Verify complete workflows by keyboard. Use logical focus order, restore focus when overlays close, and keep focus indicators clear of sticky content.',
      'Check contrast, zoom, reduced motion, and screen-reader announcements. Pair status color with text or another understandable signal.',
    ],
  },
  {
    id: 'responsive-layouts',
    name: 'Responsive layouts',
    description: 'Breakpoints, wrapping, and overflow handling.',
    compatibleTemplateIds: allTemplates,
    version: 1,
    instructions: [
      'Follow the specified section order and responsive rules. Choose any additional breakpoints from actual content constraints rather than device names.',
      'Verify long headings, translated labels, empty content, and narrow screens. Keep tables and code scrolling inside their regions without widening the page.',
      'Reserve media dimensions to avoid layout shifts. Keep touch targets usable and controls visible when text size increases.',
    ],
  },
  {
    id: 'component-architecture',
    name: 'Component architecture',
    description: 'Readable components, explicit state, and scoped styles.',
    compatibleTemplateIds: allTemplates,
    version: 1,
    instructions: [
      'Follow the destination project’s established stack. Group related components, styles, and tests by feature; separate rendering, state updates, data access, and formatting.',
      'Use descriptive names, explicit inputs, and small components with clear responsibilities. Extract shared behavior when actual repetition justifies it.',
      'Keep shared visual values in tokens and component styles scoped. Validate external data at boundaries and keep browser side effects outside presentation components.',
    ],
  },
  {
    id: 'ui-states',
    name: 'UI states & testing',
    description: 'Loading, empty, error, and recovery paths.',
    compatibleTemplateIds: allTemplates,
    version: 1,
    instructions: [
      'Define loading, empty, error, success, disabled, and pending states for real interactions. Use clear messages and recovery actions without inventing backend requirements.',
      'Prevent duplicate submissions while work is pending and preserve user input when an operation fails. Announce important state changes without unnecessary focus moves.',
      'Test critical workflows through visible outcomes, including keyboard use, narrow screens, and failure recovery. Keep sample data distinct from production behavior.',
    ],
  },
  {
    id: 'dashboard-clarity',
    name: 'Data tables & dashboards',
    description: 'Comparable metrics, usable tables, and explicit status.',
    compatibleTemplateIds: ['dashboard', 'platform'],
    version: 2,
    instructions: [
      'Align comparable values, label units, and preserve readable table headers. Use tabular numerals for aligned numeric data.',
      'Pair status colors with explicit text labels. Let wide tables scroll within their region and keep the page itself within its content width.',
    ],
  },
  {
    id: 'motion',
    name: 'Interaction & motion',
    description: 'Feedback, transitions, and reduced-motion support.',
    compatibleTemplateIds: allTemplates,
    version: 2,
    instructions: [
      'Keep motion short and purposeful for state changes, focus feedback, and transitions. Avoid unnecessary looping decoration.',
      'Honor prefers-reduced-motion by removing nonessential transforms and animation. Motion must not change the fixed structure or user-selected design values.',
    ],
  },
];
