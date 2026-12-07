/** Shows navigation placement and composition at a glance without mounting seventy live previews. */
import { getLayoutRecipe } from '../design/layouts/layoutCatalog';
import styles from './PresetMiniature.module.css';

function ContentBlocks({ styleId }) {
  if (styleId === 'bento') {
    return (
      <>
        <rect x="0" y="0" width="58" height="38" />
        <rect x="62" y="0" width="38" height="38" />
        <rect x="0" y="42" width="36" height="28" />
        <rect x="40" y="42" width="60" height="28" />
      </>
    );
  }
  if (styleId === 'editorial' || styleId === 'minimalism') {
    return (
      <>
        <rect x="0" y="0" width="100" height="35" />
        <rect x="0" y="43" width="65" height="5" />
        <rect x="0" y="54" width="85" height="5" />
        <rect x="0" y="65" width="74" height="5" />
      </>
    );
  }
  if (styleId === 'technical' || styleId === 'studio') {
    return (
      <>
        <rect x="0" y="0" width="65" height="70" />
        <rect x="71" y="0" width="29" height="20" />
        <rect x="71" y="25" width="29" height="20" />
        <rect x="71" y="50" width="29" height="20" />
      </>
    );
  }
  return (
    <>
      <rect x="0" y="0" width="30" height="23" />
      <rect x="35" y="0" width="30" height="23" />
      <rect x="70" y="0" width="30" height="23" />
      <rect x="0" y="30" width="100" height="40" />
    </>
  );
}

export default function PresetMiniature({ preset }) {
  const recipe = getLayoutRecipe(preset.templateId, preset.designStyleId);
  const left = ['left', 'floating-left', 'icon-left'].includes(recipe.navigation);
  const right = recipe.navigation === 'right';
  const bottom = ['bottom', 'floating-bottom'].includes(recipe.navigation);
  const side = left || right;
  const navigation = side
    ? { x: right ? 130 : 8, y: 8, width: 22, height: 84 }
    : { x: 8, y: bottom ? 78 : 8, width: 144, height: 14 };
  return (
    <svg
      className={`${styles.miniature} ${styles[preset.designStyleId]}`}
      viewBox="0 0 160 100"
      aria-hidden="true"
      style={{
        '--mini-background': preset.colors.backgroundColor,
        '--mini-surface': preset.colors.surfaceColor,
        '--mini-accent': preset.colors.primaryColor,
        '--mini-text': preset.colors.textColor,
      }}
    >
      <rect className={styles.canvas} width="160" height="100" rx="4" />
      <rect className={styles.navigation} {...navigation} />
      <g
        className={styles.blocks}
        transform={`translate(${left ? 37 : 8} ${side || bottom ? 9 : 29}) scale(${side ? 0.85 : 1.44} ${side ? 1.18 : 0.88})`}
      >
        <ContentBlocks styleId={preset.designStyleId} />
      </g>
    </svg>
  );
}
