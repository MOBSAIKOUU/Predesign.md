/** Exports the selected visual hierarchy independently of the example page and its content. */
import { styleDocumentSchema } from '../design/styleDocument';
import { resolveStyle } from '../design/styleDirections';
import { colorFields } from '../design/systemStyleOptions';
import { contrastRatio, getContrastingText } from '../preview/previewTheme';
import { bulletList, markdownSection, markdownTable } from './markdownFormatting';

function formatTypography({ baseFontSize }, style) {
  const { fontLabel, fontFamily, bodyLabel, bodyFamily, titleSize, narrowTitleSize, type } = style;
  return markdownSection('Typography', [
    bulletList([
      `Headings use **${fontLabel}** (\`${fontFamily}\`).`,
      `Body text and controls use **${bodyLabel}** (\`${bodyFamily}\`). Set body text at ${baseFontSize}px with a line height of 1.5.`,
      `Scale the lead heading from ${titleSize}px on wide screens to ${narrowTitleSize}px on narrow screens. Use weight ${type.weight}, line height ${type.lineHeight} and letter spacing ${type.tracking}.`,
      'Keep section headings smaller than the lead and larger than body text. Let long headings wrap.',
    ]),
  ]);
}

function contrastExceptions(colors) {
  const exceptions = [];
  for (const [background, fill] of [
    ['Background', colors.backgroundColor],
    ['Surface', colors.surfaceColor],
  ]) {
    const textWorks = contrastRatio(colors.textColor, fill) >= 4.5;
    const fallback = textWorks ? colors.textColor : getContrastingText(fill);
    if (!textWorks) exceptions.push(`Text on ${background} — use ${fallback}.`);
    if (contrastRatio(colors.mutedColor, fill) < 4.5) {
      exceptions.push(`Secondary text on ${background} — use ${fallback}.`);
    }
  }
  if (!exceptions.length) return '';
  return `These pairs fall below 4.5:1 for normal text. Change the foreground only for these combinations.\n\n${bulletList(exceptions)}`;
}

function formatColors(colors, style) {
  const usage = {
    primaryColor: 'Primary action fills and small highlights.',
    backgroundColor: 'Page canvas and space between groups.',
    surfaceColor: style.surfaceUse,
    textColor: style.textUse ?? 'Headings, body copy and labels on Background or Surface.',
    mutedColor: 'Captions, metadata and hints on Background or Surface.',
    borderColor: 'Dividers and outlines around groups or controls.',
  };
  const rows = colorFields.map(({ key, label }) => [label, colors[key], usage[key]]);
  rows.push([
    'Text on accent',
    style.accentForeground,
    'Labels and icons on solid Accent fills only.',
  ]);
  return markdownSection('Color roles', [
    markdownTable(['Role', 'Hex', 'Use'], rows),
    contrastExceptions(colors),
  ]);
}

function formatLayout(style) {
  const { gap, inset, padding } = style.space;
  const spacing = `Start with ${gap}px between groups and ${inset}px at the outer edges on wide screens.`;
  return markdownSection('Layout', [
    bulletList([
      style.layout,
      style.paddedGroup ? `${spacing} Use ${padding}px inside ${style.paddedGroup}.` : spacing,
      style.responsive,
    ]),
  ]);
}

export function createDesignMarkdown(document) {
  const { styleId, systemStyles } = styleDocumentSchema.parse(document);
  const style = resolveStyle(styleId, systemStyles);
  return (
    [
      `# ${style.label} UI style brief`,
      'Apply these roles to planned or existing content. Use only the groups the page needs and preserve the reading order of existing content.',
      formatTypography(systemStyles, style),
      formatColors(systemStyles, style),
      formatLayout(style),
    ].join('\n\n') + '\n'
  );
}
