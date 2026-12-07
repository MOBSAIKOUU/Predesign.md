/** Displays only the text, variants, and color overrides supported by the selected template element. */
import { MousePointer2, X } from 'lucide-react';
import ColorControl from './ColorControl';
import styles from './DesignPanel.module.css';

function fieldLabel(key) {
  return key.replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(/^./, (letter) => letter.toUpperCase());
}

export default function ElementControls({
  element,
  systemStyles,
  onSettingsChange,
  onClearSelection,
  controlsRef,
  layoutLabel,
}) {
  return (
    <section
      ref={controlsRef}
      tabIndex={-1}
      className={`${styles.section} ${element ? styles.selectedSection : ''}`}
      aria-labelledby="element-heading"
    >
      <div className={styles.sectionTitle}>
        <h2 id="element-heading">Selected element</h2>
        <span>03</span>
      </div>
      {!element ? (
        <div className={styles.emptyElement}>
          <MousePointer2 size={19} strokeWidth={1.3} />
          <strong>Select a preview element</strong>
          <p>Click an element in the preview to find its settings here</p>
        </div>
      ) : (
        <>
          <div className={styles.selectedElementName}>
            <span className={styles.selectionDot} />
            {element.label}
            <small>{element.kind}</small>
            <button
              className={styles.iconButton}
              type="button"
              aria-label="Clear element selection"
              onClick={onClearSelection}
            >
              <X size={12} />
            </button>
          </div>
          <p className={styles.sectionDescription}>{element.description}</p>
          {Object.entries(element.text).map(([key, value]) => (
            <label className={styles.field} key={key}>
              <span className={styles.fieldLabel}>{fieldLabel(key)}</span>
              {key === 'description' ? (
                <textarea
                  aria-label={fieldLabel(key)}
                  value={value}
                  maxLength={500}
                  rows={2}
                  onChange={(event) => onSettingsChange({ text: { [key]: event.target.value } })}
                />
              ) : (
                <input
                  type="text"
                  aria-label={fieldLabel(key)}
                  value={value}
                  maxLength={500}
                  onChange={(event) => onSettingsChange({ text: { [key]: event.target.value } })}
                />
              )}
            </label>
          ))}
          {layoutLabel ? (
            <p className={styles.smallNote}>
              Composition follows the {layoutLabel} design. Edit its text and colors here.
            </p>
          ) : (
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Component variant</span>
              <select
                value={element.variant}
                onChange={(event) => onSettingsChange({ variant: event.target.value })}
              >
                {element.supportedVariants.map((variant) => (
                  <option value={variant} key={variant}>
                    {fieldLabel(variant)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className={styles.controlDivider} />
          <span className={styles.fieldLabel}>Element color overrides</span>
          <p className={styles.smallNote}>Override system colors for this element</p>
          <div className={styles.colorGrid}>
            <ColorControl
              label="Element surface"
              value={element.styles.backgroundColor ?? systemStyles.surfaceColor}
              onChange={(backgroundColor) => onSettingsChange({ styles: { backgroundColor } })}
            />
            <ColorControl
              label="Element text"
              value={element.styles.textColor ?? systemStyles.textColor}
              onChange={(textColor) => onSettingsChange({ styles: { textColor } })}
            />
            <ColorControl
              label="Element accent"
              value={element.styles.accentColor ?? systemStyles.primaryColor}
              onChange={(accentColor) => onSettingsChange({ styles: { accentColor } })}
            />
          </div>
        </>
      )}
    </section>
  );
}
