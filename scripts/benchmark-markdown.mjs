/* global process, console */
/** Shared benchmark comparing the frozen v1 Markdown generator against the current engine. */
import { performance } from 'node:perf_hooks';
import { colorPalettes } from '../src/design/colorPalettes.js';
import {
  coreDesignPrinciples,
  designPrincipleIds,
  squirclePrinciple,
} from '../src/design/designPrinciples.js';
import { resolveStyle, styleIds } from '../src/design/styleDirections.js';
import { createStyleDocument } from '../src/design/styleDocument.js';
import { colorFields } from '../src/design/systemStyleOptions.js';
import { createDesignMarkdown } from '../src/export/createDesignMarkdown.js';
import { bulletList, markdownSection, markdownTable } from '../src/export/markdownFormatting.js';
import { contrastRatio, getContrastingText } from '../src/preview/previewTheme.js';

/** Frozen reference copy of the original v1 brief generator for apples-to-apples scoring. */
export function createDesignMarkdownBaseline(document) {
  const { styleId, systemStyles } = document;
  const style = resolveStyle(styleId, systemStyles);
  const { fontLabel, fontFamily, bodyLabel, bodyFamily, titleSize, narrowTitleSize, type } = style;
  const typography = markdownSection('Typography', [
    bulletList([
      `Headings use **${fontLabel}** (\`${fontFamily}\`).`,
      `Body text and controls use **${bodyLabel}** (\`${bodyFamily}\`). Set body text at ${systemStyles.baseFontSize}px with a line height of 1.5.`,
      `Scale the lead heading from ${titleSize}px on wide screens to ${narrowTitleSize}px on narrow screens. Use weight ${type.weight}, line height ${type.lineHeight} and letter spacing ${type.tracking}.`,
      'Keep section headings smaller than the lead and larger than body text. Let long headings wrap.',
    ]),
  ]);

  const exceptions = [];
  for (const [background, fill] of [
    ['Background', systemStyles.backgroundColor],
    ['Surface', systemStyles.surfaceColor],
  ]) {
    const textWorks = contrastRatio(systemStyles.textColor, fill) >= 4.5;
    const fallback = textWorks ? systemStyles.textColor : getContrastingText(fill);
    if (!textWorks) exceptions.push(`Text on ${background} — use ${fallback}.`);
    if (contrastRatio(systemStyles.mutedColor, fill) < 4.5) {
      exceptions.push(`Secondary text on ${background} — use ${fallback}.`);
    }
  }
  const usage = {
    primaryColor: 'Primary action fills and small highlights.',
    backgroundColor: 'Page canvas and space between groups.',
    surfaceColor: style.surfaceUse,
    textColor: style.textUse ?? 'Headings, body copy and labels on Background or Surface.',
    mutedColor: 'Captions, metadata and hints on Background or Surface.',
    borderColor: 'Dividers and outlines around groups or controls.',
  };
  const rows = colorFields.map(({ key, label }) => [label, systemStyles[key], usage[key]]);
  rows.push([
    'Text on accent',
    style.accentForeground,
    'Labels and icons on solid Accent fills only.',
  ]);
  const colors = markdownSection('Color roles', [
    markdownTable(['Role', 'Hex', 'Use'], rows),
    exceptions.length
      ? `These pairs fall below 4.5:1 for normal text. Change the foreground only for these combinations.\n\n${bulletList(exceptions)}`
      : '',
  ]);

  const { gap, inset, padding } = style.space;
  const spacing = `Start with ${gap}px between groups and ${inset}px at the outer edges on wide screens.`;
  const layout = markdownSection('Layout', [
    bulletList([
      style.layout,
      style.paddedGroup ? `${spacing} Use ${padding}px inside ${style.paddedGroup}.` : spacing,
      style.responsive,
    ]),
  ]);

  return (
    [
      `# ${style.label} UI style brief`,
      'Apply these roles to planned or existing content. Use only the groups the page needs and preserve the reading order of existing content.',
      typography,
      colors,
      layout,
    ].join('\n\n') + '\n'
  );
}

export function buildBenchmarkScenarios() {
  const scenarios = [];
  for (const styleId of styleIds) {
    scenarios.push({ name: `${styleId}-default`, doc: createStyleDocument(styleId, 'landing') });
  }
  const darkPalette = colorPalettes.find((palette) => palette.colors.backgroundColor < '#404040');
  if (darkPalette) {
    const doc = createStyleDocument('minimalism', 'dashboard');
    Object.assign(doc.systemStyles, darkPalette.colors);
    scenarios.push({ name: `dark-palette-${darkPalette.id}`, doc });
  }
  const compactBento = createStyleDocument('bento', 'platform');
  compactBento.systemStyles.density = 'compact';
  compactBento.systemStyles.shadow = 'elevated';
  compactBento.systemStyles.cornerRadius = 20;
  compactBento.systemStyles.principles = ['squircle', 'eight-point-grid', 'proximity-grouping'];
  scenarios.push({ name: 'bento-compact-squircle', doc: compactBento });

  const sharpEditorial = createStyleDocument('editorial', 'editorial');
  sharpEditorial.systemStyles.cornerRadius = 0;
  sharpEditorial.systemStyles.shadow = 'none';
  sharpEditorial.systemStyles.baseFontSize = 18;
  sharpEditorial.systemStyles.principles = ['squircle', 'optical-alignment'];
  scenarios.push({ name: 'editorial-sharp-radius0', doc: sharpEditorial });

  const poppinsBrutal = createStyleDocument('brutalism', 'storefront');
  poppinsBrutal.systemStyles.fontFamily = 'poppins';
  poppinsBrutal.systemStyles.shadow = 'elevated';
  poppinsBrutal.systemStyles.principles = ['fitts-targets', 'accessible-states'];
  scenarios.push({ name: 'brutalism-poppins-elevated', doc: poppinsBrutal });

  const latoUtilitarian = createStyleDocument('utilitarian', 'dashboard');
  latoUtilitarian.systemStyles.fontFamily = 'lato';
  latoUtilitarian.systemStyles.density = 'compact';
  latoUtilitarian.systemStyles.principles = ['hicks-hierarchy', 'color-balance'];
  scenarios.push({ name: 'utilitarian-lato-compact', doc: latoUtilitarian });

  const lowContrast = createStyleDocument('minimalism', 'landing');
  Object.assign(lowContrast.systemStyles, {
    textColor: '#000000',
    mutedColor: '#909090',
    surfaceColor: '#ffffff',
    backgroundColor: '#222222',
    primaryColor: '#777777',
  });
  scenarios.push({ name: 'low-contrast-audit', doc: lowContrast });

  const allPrinciples = createStyleDocument('bento', 'mobile');
  allPrinciples.systemStyles.cornerRadius = 16;
  allPrinciples.systemStyles.principles = [...designPrincipleIds];
  scenarios.push({ name: 'all-principles-enabled', doc: allPrinciples });

  const midAccent = createStyleDocument('utilitarian', 'portfolio');
  midAccent.systemStyles.primaryColor = '#123456';
  midAccent.systemStyles.cornerRadius = 8;
  scenarios.push({ name: 'custom-accent-contrast', doc: midAccent });

  const previewIsolation = createStyleDocument('editorial', 'mobile');
  previewIsolation.preview = { layoutId: 'mobile', title: 'Private <script>alert(1)</script>' };
  previewIsolation.motion = { profileId: 'stagger', intensity: 'subtle', speed: 'standard' };
  previewIsolation.systemStyles.principles = ['optical-alignment'];
  scenarios.push({ name: 'preview-isolation-xss', doc: previewIsolation });

  const noRadiusShadow = createStyleDocument('minimalism', 'landing');
  noRadiusShadow.systemStyles.cornerRadius = 12;
  noRadiusShadow.systemStyles.shadow = 'soft';
  noRadiusShadow.systemStyles.principles = ['squircle'];
  scenarios.push({ name: 'minimalism-squircle-soft', doc: noRadiusShadow });

  const highBaseSize = createStyleDocument('editorial', 'landing');
  highBaseSize.systemStyles.baseFontSize = 17;
  highBaseSize.systemStyles.fontFamily = 'merriweather';
  scenarios.push({ name: 'editorial-merriweather-17px', doc: highBaseSize });

  const tonticonsGlass = createStyleDocument('bento', 'dashboard');
  tonticonsGlass.systemStyles.includeTonticons = true;
  scenarios.push({ name: 'bento-tonticons-glass', doc: tonticonsGlass });

  return scenarios;
}

function ratio(hits, total) {
  return total === 0 ? 100 : (hits / total) * 100;
}

export function scoreScenario({ name, doc }, markdown) {
  const style = resolveStyle(doc.styleId, doc.systemStyles);
  const { systemStyles } = doc;
  const squircleActive =
    systemStyles.principles.includes('squircle') && systemStyles.cornerRadius > 0;

  // 1. Token completeness (all 7 colors, fonts, sizes, spacing, radius, border, shadow, :root block)
  const tokenChecks = [
    markdown.includes('```css\n:root {'),
    markdown.includes(`--color-accent: ${systemStyles.primaryColor};`),
    markdown.includes(`--color-accent-foreground: ${style.accentForeground};`),
    markdown.includes(`--color-bg: ${systemStyles.backgroundColor};`),
    markdown.includes(`--color-surface: ${systemStyles.surfaceColor};`),
    markdown.includes(`--color-text: ${systemStyles.textColor};`),
    markdown.includes(`--color-text-muted: ${systemStyles.mutedColor};`),
    markdown.includes(`--color-border: ${systemStyles.borderColor};`),
    markdown.includes(`--font-heading: ${style.fontFamily};`),
    markdown.includes(`--font-body: ${style.bodyFamily};`),
    markdown.includes(`--text-base: ${systemStyles.baseFontSize}px;`),
    markdown.includes(`--text-lead: ${style.titleSize}px;`),
    markdown.includes(`--space-gap: ${style.space.gap}px;`),
    markdown.includes(`--radius-surface: ${systemStyles.cornerRadius}px;`),
    markdown.includes(`--shadow-surface: ${style.surfaceShadow};`),
  ];

  // 2. Accessibility & contrast
  const failingPairs = [];
  for (const [label, fill] of [
    ['Background', systemStyles.backgroundColor],
    ['Surface', systemStyles.surfaceColor],
  ]) {
    if (contrastRatio(systemStyles.textColor, fill) < 4.5) failingPairs.push(`Text on ${label}`);
    if (contrastRatio(systemStyles.mutedColor, fill) < 4.5)
      failingPairs.push(`Secondary text on ${label}`);
  }
  const a11yChecks = [
    markdown.includes(`| Text on accent | ${style.accentForeground} |`),
    contrastRatio(style.accentForeground, systemStyles.primaryColor) >= 4.5,
    failingPairs.length === 0
      ? /meet WCAG AA|4\.5:1/i.test(markdown)
      : failingPairs.every((pair) => markdown.includes(pair)) &&
        markdown.includes(`| Text | ${systemStyles.textColor} |`) &&
        markdown.includes(`| Secondary text | ${systemStyles.mutedColor} |`),
  ];
  if (failingPairs.length > 0) {
    a11yChecks.push(/\(\d+\.\d+:1\)/.test(markdown));
  }

  // 3. Shape & elevation fidelity
  const shapeChecks = [
    markdown.includes('## Shape & elevation'),
    markdown.includes(`${systemStyles.cornerRadius}px`),
    markdown.includes(`${style.controlRadius}px`),
    markdown.includes(`--border-width: ${style.border}px;`),
    style.border === 0
      ? /Borders are omitted \(`0px`\)/.test(markdown) &&
        /Keep surfaces and tiles borderless/.test(markdown)
      : markdown.includes(`${style.border}px solid`),
    systemStyles.shadow === 'none'
      ? /flat.*no drop shadows/i.test(markdown)
      : markdown.includes(style.surfaceShadow),
    squircleActive
      ? markdown.includes('corner-shape: squircle') &&
        markdown.includes('--corner-shape: squircle;')
      : !markdown.includes('--corner-shape: squircle;'),
  ];

  // 4. Layout & responsive precision
  const layoutChecks = [
    markdown.includes(`from ${style.titleSize}px on wide screens to ${style.narrowTitleSize}px`),
    markdown.includes(`weight ${style.type.weight}`),
    markdown.includes(`${style.space.gap}px between groups`),
    markdown.includes(`${style.space.inset}px at the outer edges`),
    style.paddedGroup
      ? markdown.includes(`${style.space.padding}px inside ${style.paddedGroup}`)
      : !markdown.includes('px inside'),
    markdown.includes(systemStyles.density),
    markdown.includes('tabular-nums'),
    markdown.includes('60–70ch'),
  ];

  // 5. UI/UX principles integration (7 core principles built-in + optional squircle)
  const principleChecks = [markdown.includes('## UI/UX principles')];
  for (const principle of coreDesignPrinciples) {
    principleChecks.push(markdown.includes(`**${principle.label}:**`));
  }
  if (squircleActive) {
    principleChecks.push(markdown.includes(`**${squirclePrinciple.label}:**`));
  } else {
    principleChecks.push(!markdown.includes(`**${squirclePrinciple.label}:**`));
  }

  // 6. Preview hygiene, optional icons & safety
  const iconCheck = systemStyles.includeTonticons
    ? markdown.includes('## Icons') &&
      markdown.includes('npm install tonticons-react') &&
      markdown.includes('variant="glass"')
    : !markdown.includes('## Icons');
  const hygieneChecks = [
    !markdown.includes(doc.preview.title),
    !markdown.includes('<script>'),
    !/\bundefined\b|\bNaN\b/.test(markdown),
    !/\ba \*\*elevated\*\*/i.test(markdown),
    !/\b(Replay|Pause|stagger|macOS|iOS)\b/i.test(markdown),
    markdown.includes('## Guardrails'),
    iconCheck,
  ];

  return {
    name,
    tokenCompleteness: ratio(tokenChecks.filter(Boolean).length, tokenChecks.length),
    accessibility: ratio(a11yChecks.filter(Boolean).length, a11yChecks.length),
    shapeElevation: ratio(shapeChecks.filter(Boolean).length, shapeChecks.length),
    layoutPrecision: ratio(layoutChecks.filter(Boolean).length, layoutChecks.length),
    principlesIntegration: ratio(principleChecks.filter(Boolean).length, principleChecks.length),
    previewHygiene: ratio(hygieneChecks.filter(Boolean).length, hygieneChecks.length),
  };
}

export function runBenchmark(generator, { passes = 3, perfIterations = 500 } = {}) {
  const scenarios = buildBenchmarkScenarios();
  const dimensions = [
    'tokenCompleteness',
    'accessibility',
    'shapeElevation',
    'layoutPrecision',
    'principlesIntegration',
    'previewHygiene',
  ];

  const totals = Object.fromEntries(dimensions.map((key) => [key, 0]));
  let deterministic = true;
  let totalChecks = 0;

  for (let pass = 0; pass < passes; pass += 1) {
    for (const scenario of scenarios) {
      const first = generator(scenario.doc);
      const second = generator(scenario.doc);
      if (first !== second) deterministic = false;
      const scored = scoreScenario(scenario, first);
      for (const dim of dimensions) totals[dim] += scored[dim];
      totalChecks += 1;
    }
  }

  const averages = Object.fromEntries(
    dimensions.map((dim) => [dim, Number((totals[dim] / totalChecks).toFixed(1))]),
  );
  const determinismScore = deterministic ? 100 : 0;

  // Measure generation throughput
  const start = performance.now();
  for (let i = 0; i < perfIterations; i += 1) {
    generator(scenarios[i % scenarios.length].doc);
  }
  const elapsedMs = performance.now() - start;
  const msPerBrief = Number((elapsedMs / perfIterations).toFixed(4));

  const overall = Number(
    (
      (dimensions.reduce((sum, dim) => sum + averages[dim], 0) + determinismScore) /
      (dimensions.length + 1)
    ).toFixed(1),
  );

  return {
    scenarios: scenarios.length,
    passes,
    averages,
    determinism: determinismScore,
    msPerBrief,
    overall,
  };
}

if (process.argv[1] && import.meta.url === `file:///${process.argv[1].replaceAll('\\', '/')}`) {
  const baseline = runBenchmark(createDesignMarkdownBaseline, { passes: 3, perfIterations: 500 });
  const improved = runBenchmark(createDesignMarkdown, { passes: 3, perfIterations: 500 });

  console.log('\n=== Markdown Engine Benchmark (3 passes × 16 scenarios, 500 perf runs) ===\n');
  console.log('| Dimension | Baseline (v1) | Improved (v2) | Delta |');
  console.log('| --- | ---: | ---: | ---: |');
  const labels = {
    tokenCompleteness: 'Token completeness',
    accessibility: 'Accessibility & contrast',
    shapeElevation: 'Shape & elevation fidelity',
    layoutPrecision: 'Layout & responsive precision',
    principlesIntegration: 'UI/UX principles integration',
    previewHygiene: 'Preview hygiene & safety',
  };
  for (const [key, label] of Object.entries(labels)) {
    const b = baseline.averages[key];
    const v = improved.averages[key];
    const d = (v - b).toFixed(1);
    console.log(`| ${label} | ${b.toFixed(1)}% | ${v.toFixed(1)}% | ${d >= 0 ? '+' : ''}${d}% |`);
  }
  console.log(
    `| Determinism | ${baseline.determinism}% | ${improved.determinism}% | ${(improved.determinism - baseline.determinism).toFixed(1)}% |`,
  );
  console.log(
    `| **Overall Score** | **${baseline.overall}%** | **${improved.overall}%** | **+${(improved.overall - baseline.overall).toFixed(1)}%** |`,
  );
  console.log(
    `\nThroughput: Baseline ${baseline.msPerBrief} ms/brief | Improved ${improved.msPerBrief} ms/brief\n`,
  );
}
