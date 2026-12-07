/** Small formatting primitives; authored text is escaped only at the content boundary. */
export function readableLabel(key) {
  return key.replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(/^./, (letter) => letter.toUpperCase());
}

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

// Prevent authored punctuation from becoming Markdown structure, HTML, links, or instructions.
export function literalText(value) {
  const characters = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
  return String(value)
    .replace(
      /[&<>`#*_[\]()|\\~]/g,
      (character) => characters[character] ?? `&#${character.charCodeAt(0)};`,
    )
    .replace(/\r\n?|\n/g, ' &#10; ');
}
