/** Exports finite website entrances with the preview's exact timing and region grouping. */
import { resolveMotion } from '../motion/motionProfiles';
import { getEntranceRegionIds, getNestedEntranceNote, getRegionLabel } from './contentRegions';
import { markdownSection, markdownTable } from './markdownFormatting';

const effectBehavior = {
  fade: 'Animate opacity only from 0 to 1 for all regions together. Do not translate or scale content.',
  slide:
    'Move all regions together from the configured vertical offset to y: 0px while opacity changes from 0 to 1. Do not scale content.',
  stagger:
    'Animate opacity only from 0 to 1 in document order. Delay each region by its zero-based index multiplied by the entrance stagger. Do not translate or scale content.',
};

function formatEntranceOrder(design) {
  return [
    '### Entrance region order',
    'Use the following document order for the entrance sequence. CSS may arrange these regions in a different visual order; do not change the selected composition to match this list.',
    getEntranceRegionIds(design)
      .map((id, index) => `${index + 1}. ${getRegionLabel(design, id)} (${id})`)
      .join('\n'),
    getNestedEntranceNote(design),
  ].join('\n\n');
}

export function formatMotionMarkdown(design) {
  const motion = resolveMotion(design.motion);
  const behavior = motion.enabled
    ? `Apply a finite, one-time entrance to the website content regions listed below. ${effectBehavior[motion.profileId]} Use one iteration and the configured easing. Hold the starting values during any delay, then release the effect after completion. Preserve static layout offsets and avoid compounding nested entrances. Play once when content first appears; do not replay on text edits or ordinary rerenders.`
    : 'Off disables configured entrance animations, including when general interaction guidance is selected. Show every region immediately at opacity 1, translation x: 0px / y: 0px, and scale 1.';
  return markdownSection('Configured motion', [
    markdownTable(
      ['Motion setting', 'Effective value'],
      [
        ['Effect', motion.enabled ? motion.label : 'Off'],
        ['Entrance duration', `${motion.duration}ms`],
        ['Entrance stagger', `${motion.stagger}ms`],
        ['Easing', motion.easing],
        ['Entrance start translation', `x: ${motion.translateX}px; y: ${motion.translateY}px`],
        ['Entrance start scale', motion.scale],
      ],
    ),
    behavior,
    motion.enabled ? formatEntranceOrder(design) : null,
    'Keep ordinary hover feedback and visible keyboard focus immediate. Do not add hover translation, scaling, or other decorative motion. Reveal a focused region immediately by cancelling its entrance, including any delay; do not animate a region that already contains focus.',
    'Do not animate decorative frames or window chrome. Do not independently animate skeleton bars: their containing content region may enter as a whole, but the bars have no shimmer, pulse, or loading animation. Motion must not change layout measurements or the selected composition.',
    "Treat motion as progressive enhancement: content must remain visible and usable when animation APIs are unavailable. For prefers-reduced-motion: reduce, cancel configured entrances and show content immediately in its final state; respond when that preference changes. Read the visitor's preference at runtime rather than saving the editor's preference.",
    'Replay and pause are editor-only controls, not exported website playback preferences.',
  ]);
}
