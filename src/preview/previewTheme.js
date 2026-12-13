/** Chooses a foreground with at least 4.5:1 contrast for filled accents, including medium colors where dark gray and white both fall short. */
function relativeLuminance(hexColor) {
  const channels = [1, 3, 5]
    .map((offset) => parseInt(hexColor.slice(offset, offset + 2), 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

export function contrastRatio(first, second) {
  const a = relativeLuminance(first);
  const b = relativeLuminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function getContrastingText(hexColor) {
  const luminance = relativeLuminance(hexColor);
  const darkGrayContrast = (luminance + 0.05) / (relativeLuminance('#171717') + 0.05);
  const whiteContrast = 1.05 / (luminance + 0.05);

  if (darkGrayContrast >= 4.5) return '#171717';
  if (whiteContrast >= 4.5) return '#ffffff';
  return '#000000';
}
