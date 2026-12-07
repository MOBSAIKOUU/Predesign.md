/** Includes selected advice and its original attribution without changing explicit design requirements. */
import { coreGuidance } from '../guidance/guidancePacks';
import { bulletList, markdownSection } from './markdownFormatting';

function formatGuidanceSources(packs) {
  const sources = new Map();
  for (const pack of packs) {
    if (pack.source) sources.set(pack.source.id, pack.source);
  }
  if (!sources.size) return null;
  const notices = [...sources.values()].map((source) =>
    [
      `### ${source.title}`,
      `Adapted from [${source.title}](${source.sourceUrl}) by ${source.author}. Repository: [${source.title}](${source.repositoryUrl}).`,
      `License: [${source.licenseName}](${source.licenseUrl}). Retain this credit and license notice when sharing the adapted guidance.`,
      `Source revision: ${source.revision}`,
      `Changes: ${source.changes}`,
      source.licenseText ? `License notice:\n\n${source.licenseText}` : null,
    ]
      .filter(Boolean)
      .join('\n\n'),
  );
  return markdownSection('Guidance sources and licenses', [
    'These notices apply to the adapted guidance, not to your own page content or implementation.',
    notices.join('\n\n'),
  ]);
}

export function formatGuidanceMarkdown({ selectedGuidancePacks }) {
  const sections = [
    markdownSection('Core design and accessibility guidance', [bulletList(coreGuidance)]),
  ];
  if (selectedGuidancePacks.length) {
    sections.push(
      markdownSection('Selected guidance packs', [
        'Explicit values and selected structure in this brief take precedence over general advice. Configured motion settings above take precedence over general motion advice. Guidance is embedded here and requires no external skill installation.',
        selectedGuidancePacks
          .map((pack) => `### ${pack.name}\n\n${bulletList(pack.instructions)}`)
          .join('\n\n'),
      ]),
    );
  }
  sections.push(formatGuidanceSources(selectedGuidancePacks));
  return sections.filter(Boolean).join('\n\n');
}
