/** Resolves derived appearance values shared by the preview and its implementation brief. */
import { fontOptions } from './fontOptions';
import { getMaterialTokens } from './materialTokens';
import { getContrastingText } from '../preview/previewTheme';

export function getAppearanceTokens(systemStyles) {
  const compact = systemStyles.density === 'compact';
  const font = fontOptions[systemStyles.fontFamily];
  return {
    fontLabel: font.label,
    fontFamily: font.family,
    accentForeground: getContrastingText(systemStyles.primaryColor),
    cardPadding: compact ? 10 : 14,
    recipePaddingAdjustment: compact ? -4 : 0,
    shadows: getMaterialTokens(systemStyles),
  };
}
