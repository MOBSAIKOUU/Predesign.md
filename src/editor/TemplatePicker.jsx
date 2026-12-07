/** Shows every layout family in a compact radio dropdown, with keyboard selection and predictable focus when it closes. */
import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { templateCatalog, getTemplate } from '../templates/templateCatalog';
import styles from './DesignPanel.module.css';

export default function TemplatePicker({ templateId, onTemplateChange, children }) {
  const [expanded, setExpanded] = useState(false);
  const pickerRef = useRef(null);
  const triggerRef = useRef(null);
  const selectedRadioRef = useRef(null);
  const optionsId = useId();
  const selectedTemplate = getTemplate(templateId);

  useEffect(() => {
    if (!expanded) return;
    selectedRadioRef.current?.focus();
    function closeOutside(event) {
      if (!pickerRef.current?.contains(event.target)) setExpanded(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [expanded]);

  function closePicker() {
    setExpanded(false);
    triggerRef.current?.focus();
  }

  function chooseTemplate(id) {
    onTemplateChange(id);
    closePicker();
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape' && expanded) {
      event.preventDefault();
      event.stopPropagation();
      closePicker();
    }
  }

  return (
    <section className={styles.section} aria-labelledby="layout-heading">
      <div className={styles.sectionTitle}>
        <h2 id="layout-heading">Starting layout</h2>
        <span>01</span>
      </div>
      <p className={styles.sectionDescription}>Choose a layout family</p>
      <div ref={pickerRef} className={styles.layoutPicker} onKeyDown={handleKeyDown}>
        <button
          ref={triggerRef}
          type="button"
          className={styles.layoutTrigger}
          aria-label="Choose starting layout"
          aria-expanded={expanded}
          aria-controls={optionsId}
          onClick={() => setExpanded(!expanded)}
        >
          <span>{selectedTemplate.label}</span>
          <ChevronDown size={13} />
        </button>
        <fieldset
          id={optionsId}
          hidden={!expanded}
          className={styles.layoutOptions}
          role="radiogroup"
          aria-label="Starting layout options"
        >
          {templateCatalog.map((template) => {
            const selected = templateId === template.id;
            return (
              <label key={template.id} className={styles.layoutOption}>
                <input
                  ref={selected ? selectedRadioRef : null}
                  type="radio"
                  name={optionsId}
                  value={template.id}
                  checked={selected}
                  aria-label={template.label}
                  onChange={() => chooseTemplate(template.id)}
                  onClick={() => {
                    if (selected) closePicker();
                  }}
                />
                <span>
                  <strong>{template.label}</strong>
                  <small>{template.description}</small>
                </span>
              </label>
            );
          })}
        </fieldset>
      </div>
      <p className={styles.smallNote}>Keeps system styles · resets element edits</p>
      {children}
    </section>
  );
}
