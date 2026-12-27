/** Defines the shared visual defaults and bounded choices used by templates, validation, and editor controls. */
export const defaultSystemStyles = {
  primaryColor: '#4263eb',
  backgroundColor: '#f7f8fa',
  surfaceColor: '#ffffff',
  textColor: '#20242e',
  mutedColor: '#7d8492',
  borderColor: '#e7e9ee',
  fontFamily: 'sans',
  baseFontSize: 14,
  cornerRadius: 12,
  density: 'comfortable',
  shadow: 'soft',
  principles: [],
  includeTonticons: false,
};

export const colorFields = [
  { key: 'primaryColor', label: 'Accent' },
  { key: 'backgroundColor', label: 'Background' },
  { key: 'surfaceColor', label: 'Surface' },
  { key: 'textColor', label: 'Text' },
  { key: 'mutedColor', label: 'Secondary text' },
  { key: 'borderColor', label: 'Border' },
];
