/** Names each supported typeface and its preview stack. Legacy IDs keep existing saves readable; bundled faces need no font service. */
export const fontOptions = {
  sans: {
    label: 'System sans',
    group: 'System fonts',
    family: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  serif: { label: 'Georgia', group: 'System fonts', family: 'Georgia, "Times New Roman", serif' },
  mono: {
    label: 'Consolas',
    group: 'System fonts',
    family: 'Consolas, "SFMono-Regular", "Liberation Mono", monospace',
  },
  arial: { label: 'Arial', group: 'System fonts', family: 'Arial, Helvetica, sans-serif' },
  verdana: { label: 'Verdana', group: 'System fonts', family: 'Verdana, Geneva, sans-serif' },
  trebuchet: {
    label: 'Trebuchet MS',
    group: 'System fonts',
    family: '"Trebuchet MS", Arial, sans-serif',
  },
  times: {
    label: 'Times New Roman',
    group: 'System fonts',
    family: '"Times New Roman", Times, serif',
  },
  courier: {
    label: 'Courier New',
    group: 'System fonts',
    family: '"Courier New", Courier, monospace',
  },
  inter: {
    label: 'Inter',
    group: 'Bundled sans serif',
    family: '"Inter Variable", Arial, sans-serif',
  },
  roboto: {
    label: 'Roboto',
    group: 'Bundled sans serif',
    family: '"Roboto Variable", Arial, sans-serif',
  },
  'open-sans': {
    label: 'Open Sans',
    group: 'Bundled sans serif',
    family: '"Open Sans Variable", Arial, sans-serif',
  },
  lato: {
    label: 'Lato',
    group: 'Bundled sans serif',
    family: 'Lato, Arial, sans-serif',
    headingWeight: 700,
  },
  montserrat: {
    label: 'Montserrat',
    group: 'Bundled sans serif',
    family: '"Montserrat Variable", Arial, sans-serif',
  },
  poppins: {
    label: 'Poppins',
    group: 'Bundled sans serif',
    family: 'Poppins, Arial, sans-serif',
    headingWeight: 600,
  },
  merriweather: {
    label: 'Merriweather',
    group: 'Bundled serif & mono',
    family: '"Merriweather Variable", Georgia, serif',
  },
  'playfair-display': {
    label: 'Playfair Display',
    group: 'Bundled serif & mono',
    family: '"Playfair Display Variable", Georgia, serif',
  },
  'jetbrains-mono': {
    label: 'JetBrains Mono',
    group: 'Bundled serif & mono',
    family: '"JetBrains Mono Variable", Consolas, monospace',
  },
};

export const fontFamilies = Object.fromEntries(
  Object.entries(fontOptions).map(([id, font]) => [id, font.family]),
);
