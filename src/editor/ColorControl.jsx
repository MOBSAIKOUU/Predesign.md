/** Pairs a native color picker with a readable hex field. Incomplete typed colors are committed only when valid. */
import { useId } from 'react';
import styles from './EditorFields.module.css';

export default function ColorControl({ label, value, onChange }) {
  const hexId = useId();
  function commitHex(event) {
    const candidate = event.currentTarget.value.trim();
    if (/^#[0-9a-f]{6}$/i.test(candidate)) onChange(candidate.toLowerCase());
    else event.currentTarget.value = value.toUpperCase();
  }

  return (
    <div className={styles.colorControl}>
      <label htmlFor={hexId} className={styles.fieldLabel}>
        {label}
      </label>
      <div className={styles.colorValue}>
        <input
          type="color"
          aria-label={`${label} color`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          key={value}
          id={hexId}
          type="text"
          aria-label={`${label} hex`}
          defaultValue={value.toUpperCase()}
          maxLength={7}
          spellCheck="false"
          onBlur={commitHex}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
          }}
        />
      </div>
    </div>
  );
}
