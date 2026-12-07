/** Formats effective global tokens; material defaults never replace customized values. */
import { getAppearanceTokens } from '../design/appearanceTokens';
import { markdownSection, markdownTable, readableLabel } from './markdownFormatting';

const tokenRoles = {
  primaryColor: 'Actions, active navigation, chart and progress accents.',
  backgroundColor: 'Website canvas.',
  surfaceColor: 'Component surfaces before the selected material treatment.',
  textColor: 'Primary readable text.',
  mutedColor: 'Secondary text and metadata.',
  borderColor: 'Dividers and component borders before material adjustments.',
  fontFamily: 'Use this font stack throughout the page.',
  baseFontSize: 'Base size; apply the specified heading and metadata ratios to it.',
  cornerRadius: 'Base component radius; retain explicit material multipliers.',
  density: 'Controls base card padding and recipe-specific padding adjustments.',
  shadow: 'Configured shadow choice; None also disables material shadows.',
};

export function formatAppearanceMarkdown({ systemStyles, layout }) {
  const tokens = getAppearanceTokens(systemStyles);
  const rows = Object.entries(systemStyles).map(([key, value]) => {
    let formatted = value;
    if (key === 'baseFontSize' || key === 'cornerRadius') formatted = `${value}px`;
    if (key === 'fontFamily') formatted = `${tokens.fontLabel}: ${tokens.fontFamily}`;
    return [readableLabel(key), formatted, tokenRoles[key]];
  });
  return markdownSection('System-wide design defaults', [
    markdownTable(['Design token', 'System-wide default', 'Usage'], rows),
    markdownTable(
      ['Derived value', 'Effective value'],
      [
        ['Accent foreground', tokens.accentForeground],
        ['Base card padding', `${tokens.cardPadding}px`],
        ['Recipe padding adjustment', `${layout ? tokens.recipePaddingAdjustment : 0}px`],
        ['Standard surface shadow', tokens.shadows.surfaceShadow],
      ],
    ),
    `Resolved spacing: ${tokens.cardPadding}px card padding. ${layout ? 'Apply the recipe padding adjustment to fixed recipe paddings above 4px; zero and tiny paddings stay fixed. Gaps and margins retain their specified values.' : 'For this default layout, fixed layout and component-variant paddings stay unchanged. Follow explicit responsive exceptions below.'}`,
    'Use the accent foreground on filled accent actions unless a local text override is specified. A local accent override needs its own contrasting foreground; preserve an explicit local text color. Outline variants use their stated accent border and text instead of a filled background.',
    "Use local font assets when the destination has them, otherwise load the named face with its fallback stack. Keep text visible while loading. The reference editor's bundled assets are not an instruction to copy its application or dependencies.",
  ]);
}
