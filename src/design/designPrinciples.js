/** Defines the built-in UI/UX principles exported in every brief and the optional squircle corner style toggle. */
export const squirclePrinciple = {
  id: 'squircle',
  label: 'Smooth squircle corners',
  hint: 'Use softer, continuous curves instead of sharp round corners',
  rule: 'Use continuous squircle corners (`corner-shape: squircle` with standard `border-radius` fallback) on cards, tiles, and primary controls when radius > 0.',
};

export const coreDesignPrinciples = [
  {
    id: 'optical-alignment',
    label: 'Visual alignment',
    hint: 'Balance icons and headings by eye so they look centered',
    rule: 'Optically align icons, badges, and display headings rather than relying purely on bounding-box centering; offset asymmetrical icons (e.g. play arrows) toward visual center.',
  },
  {
    id: 'eight-point-grid',
    label: 'Consistent 8px spacing',
    hint: 'Snap spacing, padding, and control heights to an 8px grid',
    rule: 'Align margins, padding, gaps, and control heights to an 8px baseline grid (using 4px half-steps only for tight inner pairs).',
  },
  {
    id: 'fitts-targets',
    label: 'Easy-to-tap buttons',
    hint: 'Make buttons at least 44px on touch screens with clear gaps',
    rule: 'Ensure interactive targets meet at least 44×44px on touch devices (36px minimum on desktop) with ≥ 8px separation between adjacent actions.',
  },
  {
    id: 'hicks-hierarchy',
    label: 'Keep choices simple',
    hint: 'One main action per section; tuck extra options away',
    rule: 'Limit each view or form section to one primary Accent CTA; group related controls into small sets and tuck secondary options behind progressive disclosures.',
  },
  {
    id: 'proximity-grouping',
    label: 'Group related items',
    hint: 'Place related items closer together than separate sections',
    rule: 'Keep inner spacing between a label and its control/value tighter than the outer gap between distinct groups so hierarchy reads without extra divider clutter.',
  },
  {
    id: 'color-balance',
    label: 'Balanced color mix',
    hint: 'Keep background calm, surfaces structured, and accent sparing',
    rule: 'Maintain roughly 60% Background canvas, 30% Surface structure, and ≤ 10% Accent reserved for primary actions and active indicators.',
  },
  {
    id: 'accessible-states',
    label: 'Clear focus & accessibility',
    hint: 'Visible keyboard focus rings, clear status labels, and reduced motion',
    rule: 'Provide visible 2px keyboard focus rings, never convey status by color alone, and honor `prefers-reduced-motion` by removing nonessential transforms.',
  },
];

export const designPrinciples = [squirclePrinciple, ...coreDesignPrinciples];

export const designPrincipleIds = designPrinciples.map(({ id }) => id);

export const designPrincipleMap = Object.fromEntries(
  designPrinciples.map((principle) => [principle.id, principle]),
);
