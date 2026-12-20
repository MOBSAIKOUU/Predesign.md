/** Renders bounded system-wide color, slider, squircle, and select controls grouped by interaction type. */
import { Check } from 'lucide-react';
import { squirclePrinciple } from '../design/designPrinciples';
import ColorControl from './ColorControl';
import PalettePicker from './PalettePicker';
import ShipbitsIcon from '../assets/shipbits/ShipbitsIcon';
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

  return (
    <section className={styles.section} aria-labelledby="system-heading">
      <div className={styles.sectionTitle}>
        <h2 id="system-heading">
          <ShipbitsIcon name="settings" />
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
          <button
            type="button"
            className={styles.principleToggle}
            aria-pressed={isSquircle}
            title={squirclePrinciple.hint}
            onClick={() => onPrincipleToggle?.(squirclePrinciple.id)}
          >
            <span>{squirclePrinciple.label}</span>
            {isSquircle && <Check size={14} aria-hidden="true" />}
          </button>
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

        {children}
      </details>
    </section>
  );
}
