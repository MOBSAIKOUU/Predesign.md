import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'tonticons-react';
import { fontOptions } from '../design/fontOptions';
import styles from './EditorFields.module.css';

const groups = ['Bundled sans serif', 'Bundled serif & mono', 'System fonts'].map((label) => ({
  label,
  fonts: Object.entries(fontOptions).filter(([, font]) => font.group === label),
}));

export default function TypefacePicker({ value, weight, onChange }) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const containerRef = useRef(null);
  const trigger = useRef(null);
  const selected = fontOptions[value];
  function sample(font) {
    return { fontFamily: font.family, fontWeight: font.headingWeight ?? weight };
  }

  function close() {
    setExpanded(false);
    trigger.current?.focus();
  }

  useEffect(() => {
    if (!expanded) return undefined;
    function dismiss(event) {
      if (!containerRef.current?.contains(event.target)) {
        setExpanded(false);
      }
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [expanded]);

  if (globalThis.CSS?.supports?.('appearance: base-select')) {
    return (
      <label className={styles.field}>
        <span className={styles.fieldLabel}>Display typeface</span>
        <select
          className={styles.typeface}
          style={sample(selected)}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {groups.map(({ label, fonts }) => (
            <optgroup key={label} label={label}>
              {fonts.map(([key, font]) => (
                <option key={key} value={key} style={sample(font)}>
                  {font.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
    );
  }

  // System menus can ignore webfonts. Keep the samples in the document in that case.
  return (
    <div
      ref={containerRef}
      className={styles.field}
      onKeyDown={(event) => {
        if (expanded && event.key === 'Escape') close();
      }}
    >
      <span className={styles.fieldLabel}>Display typeface</span>
      <button
        type="button"
        className={styles.typeface}
        style={sample(selected)}
        ref={trigger}
        aria-label={`Display typeface, ${selected.label}`}
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setExpanded(!expanded)}
      >
        {selected.label}
        <ChevronDown variant="glass" size={14} aria-hidden="true" />
      </button>
      <div id={id} className={styles.fontList} hidden={!expanded}>
        {groups.map(({ label, fonts }) => (
          <div key={label} role="group" aria-label={label}>
            <span className={styles.fieldLabel}>{label}</span>
            {fonts.map(([key, font]) => (
              <button
                type="button"
                key={key}
                style={sample(font)}
                aria-pressed={key === value}
                onClick={() => {
                  onChange(key);
                  close();
                }}
              >
                {font.label}
                {key === value && <Check variant="glass" size={14} aria-hidden="true" />}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
