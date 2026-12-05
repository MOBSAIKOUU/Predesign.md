/** Pairs a native color picker with a readable hex field. Incomplete typed colors are committed only when valid. */
import styles from './DesignPanel.module.css';

export default function ColorControl({ label, value, onChange }) {
  function commitHex(event) {
    const candidate = event.currentTarget.value.trim();
    if (/^#[0-9a-f]{6}$/i.test(candidate)) onChange(candidate.toLowerCase());
    else event.currentTarget.value = value;
  }

  return (
    <div className={styles.colorControl}>
      <span className={styles.fieldLabel}>{label}</span>
      <div className={styles.colorValue}>
        <input
          type="color"
          aria-label={`${label} color`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          key={value}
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
