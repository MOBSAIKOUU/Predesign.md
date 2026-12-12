/** Resolves material shadows once so the preview and exported brief use identical values. */
const shadows = { none: 'none', soft: '0 1px 3px #00000003', elevated: '0 5px 15px #00000012' };

export function getMaterialTokens(theme) {
  const enabled = theme.shadow !== 'none';
  const hardOffset = theme.shadow === 'soft' ? 4 : 6;
  return {
    surfaceShadow: shadows[theme.shadow],
    hardShadow: enabled ? `${hardOffset}px ${hardOffset}px 0 ${theme.textColor}` : 'none',
  };
}
