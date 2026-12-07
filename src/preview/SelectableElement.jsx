/** Makes a resolved template element selectable by pointer or keyboard, with isolated selection events and optional style overrides. */
import styles from './SelectableElement.module.css';
import { getContrastingText } from './previewTheme';

export default function SelectableElement({
  element,
  selectedElementId,
  onElementSelect,
  children,
  className = '',
  style = {},
}) {
  const selected = selectedElementId === element.id;
  const overrides = element.styles ?? {};

  function select(event) {
    event.preventDefault();
    event.stopPropagation();
    onElementSelect(element.id);
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') select(event);
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Edit ${element.label}`}
      aria-pressed={selected}
      data-element-id={element.id}
      data-preview-element
      data-preview-kind={element.kind}
      data-variant={element.variant}
      className={`${styles.element} ${selected ? styles.selected : ''} ${className}`}
      style={{
        ...style,
        backgroundColor: overrides.backgroundColor,
        color: overrides.textColor,
        ...(overrides.backgroundColor ? { '--preview-surface': overrides.backgroundColor } : {}),
        ...(overrides.textColor ? { '--preview-text': overrides.textColor } : {}),
        ...(overrides.accentColor
          ? {
              '--preview-accent': overrides.accentColor,
              '--preview-accent-text': getContrastingText(overrides.accentColor),
            }
          : {}),
      }}
      onClick={select}
      onKeyDown={handleKeyDown}
    >
      {children}
      {selected && (
        <span className={styles.selectionLabel} aria-hidden="true">
          {element.label}
        </span>
      )}
    </div>
  );
}
