/** Formats portable brief sections, lists, tables, and fenced code blocks. */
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

export function codeBlock(language, content) {
  return ['```' + language, content, '```'].join('\n');
}
