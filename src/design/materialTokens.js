/** Resolves material shadows once so the preview and exported brief use identical values. */
const shadows = { none: 'none', soft: '0 1px 3px #00000003', elevated: '0 5px 15px #00000012' };

export function getMaterialTokens(theme) {
  const enabled = theme.shadow !== 'none';
  const hardOffset = theme.shadow === 'soft' ? 3 : 5;
  return {
    surfaceShadow: shadows[theme.shadow],
    raisedShadow: enabled
      ? `6px 6px 14px color-mix(in srgb, ${theme.textColor} 14%, transparent), -6px -6px 14px color-mix(in srgb, ${theme.surfaceColor} 80%, transparent)`
      : 'none',
    insetShadow: enabled
      ? `inset 3px 3px 8px color-mix(in srgb, ${theme.textColor} 12%, transparent), inset -3px -3px 8px color-mix(in srgb, ${theme.surfaceColor} 80%, transparent)`
      : 'none',
    hardShadow: enabled ? `${hardOffset}px ${hardOffset}px 0 ${theme.textColor}` : 'none',
  };
}
