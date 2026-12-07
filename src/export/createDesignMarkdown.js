/** Validates once, then assembles a deterministic agent brief from focused pure formatters. */
import { designSchema } from '../design/designSchema';
import { resolveDesign } from '../design/resolveDesign';
import {
  formatBriefContext,
  formatImplementationGuidance,
  formatAcceptanceChecks,
  formatBriefMetadata,
} from './formatBriefContext';
import { formatStylePresetMarkdown } from './formatStylePresetMarkdown';
import { formatAppearanceMarkdown } from './formatAppearanceMarkdown';
import { formatLayoutMarkdown, formatResponsiveMarkdown } from './formatLayoutMarkdown';
import { formatMaterialMarkdown } from './formatMaterialMarkdown';
import {
  formatConfiguredContent,
  formatSampleContent,
  formatPlaceholders,
} from './formatContentMarkdown';
import { formatMotionMarkdown } from './formatMotionMarkdown';
import { formatGuidanceMarkdown } from './formatGuidanceMarkdown';

export function createDesignMarkdown(document) {
  const validated = designSchema.parse(document);
  const design = resolveDesign(validated);
  const sections = [
    formatBriefContext(design),
    formatStylePresetMarkdown(design),
    formatLayoutMarkdown(design),
    formatAppearanceMarkdown(design),
    formatMaterialMarkdown(design),
    formatConfiguredContent(design),
    formatSampleContent(design),
    formatPlaceholders(),
    formatResponsiveMarkdown(design),
    formatMotionMarkdown(design),
    formatImplementationGuidance(),
    formatGuidanceMarkdown(design),
    formatAcceptanceChecks(design),
    formatBriefMetadata(validated, design),
  ];
  return `${sections.filter(Boolean).join('\n\n')}\n`;
}
