/** Formats portable brief sections, lists, and token tables. */
export function markdownSection(title, paragraphs) {
  return [`## ${title}`, ...paragraphs].filter(Boolean).join('\n\n');
}

export function bulletList(items) {
  return items.map((item) => `- ${item}`).join('\n');
}

export function markdownTable(headings, rows) {
  const row = (cells) => `| ${cells.join(' | ')} |`;
  return [row(headings), row(headings.map(() => '---')), ...rows.map(row)].join('\n');
}
