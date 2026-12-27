/** Exports the selected visual hierarchy and active UI/UX principles independently of preview content and motion. */
import { coreDesignPrinciples, squirclePrinciple } from '../design/designPrinciples';
import { styleDocumentSchema } from '../design/styleDocument';
import { resolveStyle } from '../design/styleDirections';
import { colorFields } from '../design/systemStyleOptions';
import { contrastRatio, getContrastingText } from '../preview/previewTheme';
import { bulletList, codeBlock, markdownSection, markdownTable } from './markdownFormatting';

function hasSquircle(systemStyles) {
  return systemStyles.principles.includes('squircle') && systemStyles.cornerRadius > 0;
}

function formatRatio(ratio) {
  return `${Math.floor(ratio * 10) / 10}:1`;
}

function formatDesignTokens(systemStyles, style) {
  const { space, type, fontFamily, bodyFamily, accentForeground } = style;
  const declarations = [
    `  --color-accent: ${systemStyles.primaryColor};`,
    `  --color-accent-foreground: ${accentForeground};`,
    `  --color-bg: ${systemStyles.backgroundColor};`,
    `  --color-surface: ${systemStyles.surfaceColor};`,
    `  --color-text: ${systemStyles.textColor};`,
    `  --color-text-muted: ${systemStyles.mutedColor};`,
    `  --color-border: ${systemStyles.borderColor};`,
    `  --font-heading: ${fontFamily};`,
    `  --font-body: ${bodyFamily};`,
    `  --text-base: ${systemStyles.baseFontSize}px;`,
    `  --text-lead: ${style.titleSize}px;`,
    `  --text-lead-narrow: ${style.narrowTitleSize}px;`,
    `  --weight-heading: ${type.weight};`,
    `  --leading-body: 1.5;`,
    `  --leading-heading: ${type.lineHeight};`,
    `  --tracking-heading: ${type.tracking};`,
    `  --space-gap: ${space.gap}px;`,
    `  --space-inset: ${space.inset}px;`,
    `  --space-padding: ${space.padding}px;`,
    `  --radius-surface: ${systemStyles.cornerRadius}px;`,
    `  --radius-control: ${style.controlRadius}px;`,
    `  --border-width: ${style.border}px;`,
    `  --shadow-surface: ${style.surfaceShadow};`,
  ];
  if (hasSquircle(systemStyles)) {
    declarations.push('  --corner-shape: squircle;');
  }
  return markdownSection('Design tokens', [
    codeBlock('css', `:root {\n${declarations.join('\n')}\n}`),
  ]);
}

function formatTypography({ baseFontSize }, style) {
  const { fontLabel, fontFamily, bodyLabel, bodyFamily, titleSize, narrowTitleSize, type } = style;
  return markdownSection('Typography', [
    bulletList([
      `Headings use **${fontLabel}** (\`${fontFamily}\`).`,
      `Body text and controls use **${bodyLabel}** (\`${bodyFamily}\`). Set body text at ${baseFontSize}px with a line height of 1.5 and a readable measure of 60–70ch for prose.`,
      `Scale the lead heading from ${titleSize}px on wide screens to ${narrowTitleSize}px on narrow screens. Use weight ${type.weight}, line height ${type.lineHeight} and letter spacing ${type.tracking}.`,
      'Keep section headings smaller than the lead and larger than body text. Let long headings wrap.',
      'Use tabular numerals (`font-variant-numeric: tabular-nums`) for aligned figures, tables, and metrics.',
    ]),
  ]);
}

function formatContrastAudit(colors, accentForeground) {
  const exceptions = [];
  for (const [background, fill] of [
    ['Background', colors.backgroundColor],
    ['Surface', colors.surfaceColor],
  ]) {
    const textRatio = contrastRatio(colors.textColor, fill);
    const mutedRatio = contrastRatio(colors.mutedColor, fill);
    const textWorks = textRatio >= 4.5;
    const fallback = textWorks ? colors.textColor : getContrastingText(fill);
    if (!textWorks) {
      exceptions.push(`Text on ${background} (${formatRatio(textRatio)}) — use ${fallback}.`);
    }
    if (mutedRatio < 4.5) {
      exceptions.push(
        `Secondary text on ${background} (${formatRatio(mutedRatio)}) — use ${fallback}.`,
      );
    }
  }
  const accentRatio = contrastRatio(accentForeground, colors.primaryColor);
  if (accentRatio < 4.5) {
    exceptions.push(
      `Text on Accent (${formatRatio(accentRatio)}) — use ${getContrastingText(colors.primaryColor)}.`,
    );
  }
  if (!exceptions.length) {
    return 'All normal-text pairings (Text, Secondary text, and Text on accent) meet WCAG AA contrast (≥ 4.5:1).';
  }
  return `These pairs fall below 4.5:1 for normal text. Change the foreground only for these combinations.\n\n${bulletList(exceptions)}`;
}

function formatColors(colors, style) {
  const usage = {
    primaryColor: 'Primary action fills and small highlights.',
    backgroundColor: 'Page canvas and space between groups.',
    surfaceColor: style.surfaceUse,
    textColor: style.textUse ?? 'Headings, body copy and labels on Background or Surface.',
    mutedColor: 'Captions, metadata and hints on Background or Surface.',
    borderColor:
      style.border === 0
        ? 'Reserved for subtle focus states or optional form fields; default surfaces are borderless.'
        : 'Dividers and outlines around groups or controls.',
  };
  const rows = colorFields.map(({ key, label }) => [label, colors[key], usage[key]]);
  rows.push([
    'Text on accent',
    style.accentForeground,
    'Labels and icons on solid Accent fills only.',
  ]);
  return markdownSection('Color roles', [
    markdownTable(['Role', 'Hex', 'Use'], rows),
    formatContrastAudit(colors, style.accentForeground),
  ]);
}

function formatShapeAndElevation(systemStyles, style) {
  const { cornerRadius, borderColor, shadow } = systemStyles;
  const cornerLine =
    cornerRadius === 0
      ? 'Corners are sharp (0px for surfaces and controls).'
      : hasSquircle(systemStyles)
        ? `Corners use ${cornerRadius}px on surfaces and ${style.controlRadius}px on controls with continuous curvature (\`corner-shape: squircle\`, falling back to standard \`border-radius\` where unsupported).`
        : `Corners use ${cornerRadius}px on surfaces and ${style.controlRadius}px on controls.`;

  const borderLine =
    style.border === 0
      ? 'Borders are omitted (`0px`) on surfaces, navigation, and rows—separate groups by surface tone and spacing.'
      : `Borders use ${style.border}px solid \`${borderColor}\` (Border role).`;

  const shadowArticle = shadow === 'elevated' ? 'an' : 'a';
  const shadowLine =
    shadow === 'none'
      ? 'Elevation is flat with no drop shadows (`none`). Separate groups with tone, spacing, or borders.'
      : style.shadow === 'hardShadow'
        ? `Elevation uses ${shadowArticle} **${shadow}** hard offset shadow (\`${style.surfaceShadow}\`) to reinforce outlined edges.`
        : `Elevation uses ${shadowArticle} **${shadow}** surface shadow (\`${style.surfaceShadow}\`). Keep shadows subtle and consistent across lifted surfaces.`;

  return markdownSection('Shape & elevation', [bulletList([cornerLine, borderLine, shadowLine])]);
}

function formatLayout(systemStyles, style) {
  const { gap, inset, padding } = style.space;
  const spacing = `Start with ${gap}px between groups and ${inset}px at the outer edges on wide screens.`;
  return markdownSection('Layout', [
    bulletList([
      `Density is **${systemStyles.density}**. ${style.layout}`,
      style.paddedGroup ? `${spacing} Use ${padding}px inside ${style.paddedGroup}.` : spacing,
      style.responsive,
    ]),
  ]);
}

function formatPrinciples(systemStyles) {
  const active = hasSquircle(systemStyles)
    ? [squirclePrinciple, ...coreDesignPrinciples]
    : coreDesignPrinciples;
  const items = active.map((principle) => `**${principle.label}:** ${principle.rule}`);
  return markdownSection('UI/UX principles', [bulletList(items)]);
}

function formatIcons(systemStyles) {
  if (!systemStyles.includeTonticons) return '';
  return markdownSection('Icons', [
    'Install `tonticons-react` in your React project (supports React 18 and 19; inline SVGs with no external asset requests or stylesheets):',
    codeBlock('sh', 'npm install tonticons-react'),
    codeBlock(
      'jsx',
      [
        "import { Home, Search, Settings } from 'tonticons-react';",
        '',
        'export function ExampleIcons() {',
        '  return (',
        '    <>',
        '      <Home variant="glass" size={20} title="Home" />',
        '      <Search variant="glass" size={20} trigger="hover" aria-hidden="true" />',
        '      <Settings variant="glass" size={20} trigger="click" aria-hidden="true" />',
        '    </>',
        '  );',
        '}',
      ].join('\n'),
    ),
    bulletList([
      'Use `variant="glass"` by default (translucent gradients with exposed lines following text color for contrast on light and dark backgrounds); `"outline"`, `"solid"`, and `"duotone"` are also available.',
      'Set `size` (default `24`) to match your UI scale, and `trigger` to `"hover"`, `"click"`, `"mount"`, or `"none"` (use `"none"` for static decorative icons).',
      'Pass `title` for meaningful standalone icons, or place unlabelled decorative icons inside native buttons with `aria-hidden="true"`.',
    ]),
  ]);
}

function formatGuardrails(systemStyles, style) {
  const rules = [
    'Use only the hex values and CSS tokens listed above; do not introduce unapproved colors, decorative gradients, or arbitrary spacing values.',
    'Preserve existing reading order and content; do not invent unrelated sections or copy.',
    'Keep at most one primary Accent action per view or group and communicate state with text or icons in addition to color.',
  ];
  if (style.border === 0) {
    rules.push(
      'Keep surfaces and tiles borderless—separate groups with surface tone and spacing rather than outlines.',
    );
  }
  if (systemStyles.shadow === 'none') {
    rules.push('Keep surfaces flat—do not add drop shadows when the selected elevation is `none`.');
  } else if (style.shadow === 'hardShadow') {
    rules.push(
      'Preserve the crisp ink outline and hard offset shadow rather than substituting blurred drop shadows.',
    );
  }
  return markdownSection('Guardrails', [bulletList(rules)]);
}

export function createDesignMarkdown(document) {
  const { styleId, systemStyles } = styleDocumentSchema.parse(document);
  const style = resolveStyle(styleId, systemStyles);
  return (
    [
      `# ${style.label} UI style brief`,
      'Apply these roles to planned or existing content. Use only the groups the page needs and preserve the reading order of existing content.',
      formatDesignTokens(systemStyles, style),
      formatTypography(systemStyles, style),
      formatColors(systemStyles, style),
      formatShapeAndElevation(systemStyles, style),
      formatLayout(systemStyles, style),
      formatPrinciples(systemStyles),
      formatIcons(systemStyles),
      formatGuardrails(systemStyles, style),
    ]
      .filter(Boolean)
      .join('\n\n') + '\n'
  );
}
