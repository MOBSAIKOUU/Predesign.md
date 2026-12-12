/** Generates a deterministic style brief independently of the preview layout and its title. */
import { styleDocumentSchema } from '../design/styleDocument';
import { resolveStyle } from '../design/styleDirections';
import { colorFields } from '../design/systemStyleOptions';
import { resolveMotion } from '../motion/motionProfiles';
import { bulletList, markdownSection, markdownTable } from './markdownFormatting';

function formatTypography(systemStyles, style) {
  const { fontLabel, fontFamily, bodyLabel, bodyFamily, titleSize, type } = style;
  return markdownSection('Typography', [
    bulletList([
      `Display and headings use **${fontLabel}** (\`${fontFamily}\`).`,
      `Body and UI labels use **${bodyLabel}** (\`${bodyFamily}\`) with a ${systemStyles.baseFontSize}px base size and 1.5 line height.`,
      `For prominent headings, start from ${titleSize}px, weight ${type.weight}, line height ${type.lineHeight}, and letter spacing ${type.tracking}. Scale that hierarchy for the placement, available width, and length of the real content.`,
      'Use smaller heading levels to show the structure of each page and keep body text and controls readable on narrow screens.',
    ]),
  ]);
}

function formatColors(systemStyles, style) {
  const rows = colorFields.map(({ key, label }) => [label, systemStyles[key]]);
  rows.push(['Text on accent', style.accentForeground]);
  return markdownSection('Color roles', [
    markdownTable(['Role', 'Hex'], rows),
    'Use the accent for actions and selected states. Check contrast against the actual surfaces used for text, controls, and focus indicators.',
  ]);
}

function formatSurfaces(systemStyles, style) {
  const { gap, inset, padding } = style.space;
  return markdownSection('Spacing and components', [
    bulletList([
      `Use ${gap}px between related groups, ${inset}px around spacious sections, and ${padding}px as a starting inset for panels. Adapt these values for smaller containers.`,
      `Start with a ${systemStyles.cornerRadius}px surface radius, a ${style.controlRadius}px control radius, and ${style.border}px borders. Use the border color for separation where appropriate.`,
      'Draw dividers and horizontal rules with square ends.',
      `Surface shadow: \`${style.surfaceShadow}\`.`,
      style.components,
    ]),
  ]);
}

function formatMotion(motion) {
  const timing = resolveMotion(motion);
  if (!timing.enabled) {
    return markdownSection('Motion', [
      'Show content immediately. Keep interaction feedback immediate and visible.',
    ]);
  }
  return markdownSection('Motion', [
    `${timing.label}. ${timing.description} Use ${timing.duration}ms with \`${timing.easing}\`.`,
    bulletList([
      timing.translateY > 0
        ? `Move from ${timing.translateY}px below the resting position.`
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
      'Apply this visual direction in the destination project. For an existing interface, map these decisions to its existing components and tokens while preserving its content, navigation, semantics, and behavior. For a new interface, use the brief to style the content and structure supplied by the project.',
      formatTypography(systemStyles, style),
      formatColors(systemStyles, style),
      formatSurfaces(systemStyles, style),
      markdownSection('Layout principles', [style.layout]),
      formatMotion(motion),
      markdownSection('Implementation checks', [
        bulletList([
          'Use semantic design tokens and follow the existing stack and conventions.',
          'Check the hierarchy at narrow and wide widths with real content, including long headings.',
          'Verify accessible contrast, keyboard focus, and reduced motion. Run the destination project’s relevant checks.',
        ]),
      ]),
    ].join('\n\n') + '\n'
  );
}
