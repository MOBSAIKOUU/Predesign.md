/** Preserves legacy renderer exceptions without applying structural-preset material rules. */
import { bulletList, markdownSection } from './markdownFormatting';

const defaultRules = {
  dashboard: [
    'Keep the configured component variants. At content widths of 820px or less, hide search and metric spark bars; metric-card padding is fixed at 11px for either density. Other fixed chart, report and navigation paddings retain their layout or variant values.',
    "At 640px or less, keep two metric columns, hide the primary-action icon, and use 7px action padding. At 420px or less, hide header utility tools and stack the heading and primary action vertically. Keep the sidebar; do not apply the structural presets' horizontal-navigation collapse.",
  ],
  platform: [
    'Collection text bodies use fixed 12px padding for either density; the introduction, activity and navigation retain their fixed layout or variant paddings.',
    'The introduction background mixes 5% accent with 95% surface color. Use a 2em primary heading at wide widths; at content widths of 520px or less use 1.6em.',
    'At 780px or less, place activity below collections as a three-column activity-entry grid, with the heading, description and activity link spanning all columns. At 520px or less, use one collection column and one activity-entry column; hide utility icons, the collection sort label, and the secondary footer label.',
    'At 520px or less the default introduction uses 20px padding; the compact introduction uses 19px vertical and 20px horizontal padding. Its more-specific vertical override does not override the narrow horizontal padding.',
  ],
  mobile: [
    'Keep the 92px reference progress graphic static: stroke-dasharray: 270; stroke-dashoffset: 108. The arc is illustrative and does not recalculate from the authored summary value or sample completion text.',
    'Keep four navigation destinations after the content. The empty greeting, secondary descriptions, caption, and metadata use static skeletons rather than disappearing or implying a live request.',
    'Activity rows use 10px vertical padding in the default variant and 6px in the compact variant, independently of global density. Their icon containers cap the configured corner radius at 9px. Only the summary uses the global card-padding token.',
  ],
};

function getDefaultActionRadius({ template, systemStyles }) {
  const cap = { dashboard: 6, platform: 6, mobile: 7 }[template.id];
  return cap ? Math.min(systemStyles.cornerRadius, cap) : systemStyles.cornerRadius;
}

export function formatDefaultPresentation(design) {
  const { template, elements } = design;
  let rules = defaultRules[template.id];
  if (!rules) {
    const heading = elements[`${template.id}-heading`];
    const scale = heading.variant === 'compact' ? 1.8 : template.id === 'portfolio' ? 3.4 : 2.7;
    rules = [
      `Use a primary heading at ${scale}em of the configured base font size. Keep the configured navigation, card, footer and action variants. Card text bodies use the global card-padding token.`,
      'At content widths of 600px or less, use 18px horizontal page padding, stack the hero and cards, and clear the portfolio full-width last-card span and editorial two-row lead span. Keep navigation, introduction, content and footer in source order.',
    ];
  }
  return markdownSection('Default component presentation', [
    `Primary action radius: ${getDefaultActionRadius(design)}px. This is the default renderer's effective action radius, including any family-specific cap.`,
    bulletList(rules),
    'These component and responsive exceptions take precedence over base token defaults. They belong only to this default layout; do not import structural-preset materials or breakpoints.',
  ]);
}
