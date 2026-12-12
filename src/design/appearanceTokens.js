/** Resolves derived appearance values shared by the preview and its implementation brief. */
import { fontOptions } from './fontOptions';
import { getMaterialTokens } from './materialTokens';
import { getContrastingText } from '../preview/previewTheme';

export function getAppearanceTokens(systemStyles) {
  const font = fontOptions[systemStyles.fontFamily];
  return {
    fontLabel: font.label,
    fontFamily: font.family,
    accentForeground: getContrastingText(systemStyles.primaryColor),
    shadows: getMaterialTokens(systemStyles),
  };
}
