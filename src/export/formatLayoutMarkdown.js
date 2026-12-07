/** Describes geometry and responsive behavior for the selected recipe or the family default. */
import { bulletList, markdownSection } from './markdownFormatting';
import { formatDefaultPresentation } from './formatDefaultPresentation';

export function formatLayoutMarkdown(design) {
  const { template, layout, material } = design;
  if (!layout) {
    return [
      markdownSection('Fixed page structure', [
        template.sections
          .map((section, index) => `${index + 1}. **${section.label}:** ${section.description}`)
          .join('\n'),
        'Keep all sections visible and in this order.',
      ]),
      markdownSection('Layout proportions', [bulletList(template.layoutRules)]),
      formatDefaultPresentation(design),
    ].join('\n\n');
  }
  return markdownSection('Selected design structure', [
    `Design: ${material.label}\n\nRecipe: ${layout.id}\n\nNavigation: ${layout.navigation}\n\nComposition: ${layout.composition}`,
    bulletList(layout.layoutRules),
    'These rules define placement and order. Retain each configured content region once. Do not substitute the family default or saved element variants. Floating navigation describes an inset visual treatment in normal document flow; it does not imply fixed or sticky positioning.',
  ]);
}

export function formatResponsiveMarkdown({ template, layout }) {
  return markdownSection('Responsive behavior', [
    "Evaluate breakpoints against the website's available content-container width, before any reference-editor zoom. A max-width breakpoint includes its stated boundary. Adapt the actual page to its host; do not hardcode a decorative desktop or phone frame.",
    bulletList(layout?.responsiveRules ?? template.responsiveRules),
    ...(template.id === 'mobile' && layout
      ? [
          'Respect host safe-area insets when this page runs in an iOS-hosted environment. The simulated status bar and home indicator remain reference framing.',
        ]
      : []),
  ]);
}
