/** Generates a deterministic style brief independently of the preview layout and its title. */
import { styleDocumentSchema } from '../design/styleDocument';
import { resolveStyle } from '../design/styleDirections';
import { colorFields } from '../design/systemStyleOptions';
import { contrastRatio } from '../preview/previewTheme';
import { resolveMotion } from '../motion/motionProfiles';
import { bulletList, markdownSection, markdownTable } from './markdownFormatting';

function formatDirection(style) {
  return markdownSection('Visual direction', [
    bulletList([style.layout, style.components, style.responsive]),
  ]);
}

function formatTypography(systemStyles, style) {
  const { fontLabel, fontFamily, bodyLabel, bodyFamily, titleSize, type } = style;
  return markdownSection('Typography', [
    bulletList([
      fontFamily === bodyFamily
        ? `Use **${fontLabel}** (\`${fontFamily}\`) for headings, body text and controls.`
        : `Use **${fontLabel}** (\`${fontFamily}\`) for headings and **${bodyLabel}** (\`${bodyFamily}\`) for body text and controls.`,
      `Set body text at ${systemStyles.baseFontSize}px with 1.5 line height. Start the lead heading at ${titleSize}px, weight ${type.weight}, line height ${type.lineHeight} and letter spacing ${type.tracking}.`,
      'Scale the lead down for tight spaces and long titles. Keep section titles smaller and allow wrapping.',
      'Check loaded fonts. Use the registered family name and closest available weight. If a face is missing, use its listed fallback and report the substitution.',
    ]),
  ]);
}

function contrastWarnings(colors) {
  const warnings = [];
  for (const [role, value] of [
    ['Text', colors.textColor],
    ['Secondary text', colors.mutedColor],
  ]) {
    const affected = [
      ['Background', colors.backgroundColor],
      ['Surface', colors.surfaceColor],
    ]
      .filter(([, fill]) => contrastRatio(value, fill) < 4.5)
      .map(([name]) => name);
    if (affected.length) warnings.push(`${role} on ${affected.join(' and ')}`);
  }
  if (!warnings.length) return '';
  return `**Contrast exception.** These pairs fall below 4.5:1 for normal text — ${warnings.join(', ')}. For those pairs only, adjust the foreground to reach 4.5:1 and report the replacement values.`;
}

function formatColors(systemStyles, style) {
  const rows = colorFields.map(({ key, label }) => [label, systemStyles[key]]);
  rows.push(['Text on accent', style.accentForeground]);
  return markdownSection('Color roles', [
    markdownTable(['Role', 'Hex'], rows),
    'Pair Accent fills with Text on accent. Check links, focus rings and control boundaries against the actual background. Mark selected items with a shape, label or icon as well as color.',
    contrastWarnings(systemStyles),
  ]);
}

function formatSurfaces(systemStyles, style) {
  const { gap, inset, padding } = style.space;
  return markdownSection('Spacing and components', [
    bulletList([
      `Density is **${systemStyles.density}**. Use ${gap}px between related groups, ${inset}px around spacious sections, and ${padding}px as a starting inset for panels. Adapt these values for smaller containers.`,
      `Start with a ${systemStyles.cornerRadius}px surface radius, a ${style.controlRadius}px control radius, and ${style.border}px borders. Apply these values to bounded components. Leave open sections unboxed.`,
      'Draw dividers and horizontal rules with square ends.',
      `Surface shadow: \`${style.surfaceShadow}\`.`,
      style.surfaceShadow === 'none'
        ? 'Keep surfaces flat. Separate adjacent groups with spacing or rules.'
        : style.shadow === 'hardShadow'
          ? 'Apply the same unblurred offset to outlined buttons. Keep flat dividers free of shadows.'
          : 'Reserve elevation for distinct raised surfaces. Keep text rows and dividers flat.',
    ]),
  ]);
}

function formatMotion(motion) {
  const timing = resolveMotion(motion);
  if (!timing.enabled) {
    return markdownSection('Motion', [
      'Show content immediately. Skip entrance animations and stagger delays. Keep interaction feedback immediate and visible.',
    ]);
  }
  return markdownSection('Motion', [
    `**${timing.label}** — Animate opacity from 0 to 1 over ${timing.duration}ms with \`${timing.easing}\`.`,
    bulletList([
      timing.translateY > 0
        ? `Move from ${timing.translateY}px below the resting position to the final position during the fade.`
        : 'Keep content in place.',
      timing.stagger > 0
        ? `Offset adjacent region starts by ${timing.stagger}ms in reading order.`
        : 'Start related entrances together.',
      'Run one entrance. Reveal content immediately for reduced motion and whenever keyboard focus enters a region.',
    ]),
  ]);
}

export function createDesignMarkdown(document) {
  const { styleId, systemStyles, motion } = styleDocumentSchema.parse(document);
  const style = resolveStyle(styleId, systemStyles);
  return (
    [
      `# ${style.label} UI style brief`,
      'Implement this style on the screen or component requested by the user. If no target is specified or evident from the project, ask which screen to style. Use the project’s actual content and existing stack. Preserve navigation, semantics, data flows and behavior unless the task explicitly changes them.',
      formatDirection(style),
      markdownSection('Implementation priorities', [
        'Inspect existing components and reuse their tokens where possible. Scope overrides to the requested UI. The selected values below take precedence over style defaults. Apply only relevant patterns. Do not invent content, sections or features to illustrate the style.',
      ]),
      formatTypography(systemStyles, style),
      formatColors(systemStyles, style),
      formatSurfaces(systemStyles, style),
      formatMotion(motion),
      markdownSection('Implementation checks', [
        bulletList([
          style.visualCheck,
          'Inspect a narrow and a wide viewport with real content. Check wrapping, overflow, keyboard focus and relevant interaction states, including errors and disabled controls.',
          'Run the project’s relevant checks. Report what changed, what you verified, any deviations from the supplied values and anything you could not test.',
        ]),
      ]),
    ].join('\n\n') + '\n'
  );
}
