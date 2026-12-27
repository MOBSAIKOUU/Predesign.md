/** Renders bounded system-wide color, slider, squircle, and select controls grouped by interaction type. */
import { Settings } from 'tonticons-react';
import { squirclePrinciple } from '../design/designPrinciples';
import ColorControl from './ColorControl';
import PalettePicker from './PalettePicker';
import { colorFields } from '../design/systemStyleOptions';
import TypefacePicker from './TypefacePicker';
import styles from './EditorFields.module.css';

export default function SystemStyleControls({
  direction,
  systemStyles,
  onStyleChange,
  onPrincipleToggle,
  onPaletteChange,
  children,
}) {
  const isSquircle = (systemStyles.principles ?? []).includes(squirclePrinciple.id);
  const includeTonticons = Boolean(systemStyles.includeTonticons);

  return (
    <section className={styles.section} aria-labelledby="system-heading">
      <div className={styles.sectionTitle}>
        <h2 id="system-heading">
          <Settings variant="glass" size={16} aria-hidden="true" />
          Look & feel
        </h2>
      </div>
      <PalettePicker
        direction={direction}
        systemStyles={systemStyles}
        onPaletteChange={onPaletteChange}
      />
      <TypefacePicker
        value={systemStyles.fontFamily}
        weight={direction.type.weight}
        onChange={(id) => onStyleChange('fontFamily', id)}
      />
      <details className={styles.advanced}>
        <summary>Advanced appearance</summary>

        <fieldset className={styles.controlGroup}>
          <legend className={styles.groupHeading}>Colors</legend>
          <div className={styles.colorGrid}>
            {colorFields.map(({ key, label }) => (
              <ColorControl
                key={key}
                label={label}
                value={systemStyles[key]}
                onChange={(color) => onStyleChange(key, color)}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.controlGroup}>
          <legend className={styles.groupHeading}>Scale & corners</legend>
          <label className={styles.rangeField}>
            <span>
              <span className={styles.fieldLabel}>Base type size</span>
              <output>{systemStyles.baseFontSize} px</output>
            </span>
            <input
              type="range"
              aria-label="Base type size"
              min="12"
              max="18"
              value={systemStyles.baseFontSize}
              onChange={(event) => onStyleChange('baseFontSize', Number(event.target.value))}
            />
          </label>
          <label className={styles.rangeField}>
            <span>
              <span className={styles.fieldLabel}>Corner radius</span>
              <output>{systemStyles.cornerRadius} px</output>
            </span>
            <input
              type="range"
              aria-label="Corner radius"
              min="0"
              max="24"
              value={systemStyles.cornerRadius}
              onChange={(event) => onStyleChange('cornerRadius', Number(event.target.value))}
            />
          </label>
          <label className={styles.checkboxField} title={squirclePrinciple.hint}>
            <input
              type="checkbox"
              checked={isSquircle}
              onChange={() => onPrincipleToggle?.(squirclePrinciple.id)}
            />
            <span>{squirclePrinciple.label}</span>
          </label>
        </fieldset>

        <fieldset className={styles.controlGroup}>
          <legend className={styles.groupHeading}>Layout & depth</legend>
          <div className={styles.twoColumns}>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Density</span>
              <select
                value={systemStyles.density}
                onChange={(event) => onStyleChange('density', event.target.value)}
              >
                <option value="comfortable">Comfortable</option>
                <option value="compact">Compact</option>
              </select>
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Shadow</span>
              <select
                value={systemStyles.shadow}
                onChange={(event) => onStyleChange('shadow', event.target.value)}
              >
                <option value="none">None</option>
                <option value="soft">Soft</option>
                <option value="elevated">Elevated</option>
              </select>
            </label>
          </div>
        </fieldset>

        <fieldset className={styles.controlGroup}>
          <legend className={styles.groupHeading}>Icons</legend>
          <label
            className={styles.checkboxField}
            title="Include Tonticons install and usage steps in the Markdown brief"
          >
            <input
              type="checkbox"
              checked={includeTonticons}
              onChange={() => onStyleChange('includeTonticons', !includeTonticons)}
            />
            <span>Use Tonticons icons</span>
          </label>
        </fieldset>

        {children}
      </details>
    </section>
  );
}
