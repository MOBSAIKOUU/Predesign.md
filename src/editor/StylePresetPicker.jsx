/** Browses the active layout family's ten styles without replacing authored content or exposing unrelated choices. */
import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { getPresetsForTemplate, getStylePreset } from '../design/presets/presetCatalog';
import { designStyles } from '../design/layouts/designStyles';
import { getLayoutRecipe } from '../design/layouts/layoutCatalog';
import PresetMiniature from './PresetMiniature';
import styles from './StylePresetPicker.module.css';

function PresetSwatches({ colors }) {
  return (
    <span className={styles.swatches} aria-hidden="true">
      {Object.values(colors).map((color, index) => (
        <span key={index} style={{ backgroundColor: color }} />
      ))}
    </span>
  );
}

export default function StylePresetPicker({ templateId, presetId, onPresetChange }) {
  const [expanded, setExpanded] = useState(false);
  const pickerRef = useRef(null);
  const triggerRef = useRef(null);
  const listId = useId();
  const presets = getPresetsForTemplate(templateId);
  const selectedPreset = getStylePreset(presetId);

  useEffect(() => {
    if (!expanded) return;
    function closeOutside(event) {
      if (!pickerRef.current?.contains(event.target)) setExpanded(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [expanded]);

  function handleKeyDown(event) {
    if (event.key !== 'Escape' || !expanded) return;
    event.stopPropagation();
    setExpanded(false);
    triggerRef.current?.focus();
  }

  return (
    <div className={styles.picker} ref={pickerRef} onKeyDown={handleKeyDown}>
      <span className={styles.label}>Style preset</span>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-label="Browse style presets"
        aria-expanded={expanded}
        aria-controls={listId}
        onClick={() => setExpanded(!expanded)}
      >
        <span>
          <strong>{selectedPreset?.name ?? 'Default layout'}</strong>
          <small>
            {selectedPreset
              ? designStyles[selectedPreset.designStyleId].label
              : `${presets.length} designs for this family`}
          </small>
        </span>
        <ChevronDown size={16} />
      </button>
      <div
        id={listId}
        role="group"
        aria-label="Style presets"
        className={styles.options}
        hidden={!expanded}
      >
        {presets.map((preset) => (
          <button
            type="button"
            key={preset.id}
            className={styles.option}
            aria-label={`Use ${preset.name} style`}
            aria-description={getLayoutRecipe(templateId, preset.designStyleId).description}
            title={getLayoutRecipe(templateId, preset.designStyleId).description}
            aria-pressed={preset.id === presetId}
            onClick={() => onPresetChange(preset.id)}
          >
            <span className={styles.optionHeading}>
              <strong>{preset.name}</strong>
              {preset.id === presetId && <Check size={16} />}
            </span>
            <PresetMiniature preset={preset} />
            <span className={styles.styleLabel}>{designStyles[preset.designStyleId].label}</span>
            <PresetSwatches colors={preset.colors} />
            <small>{getLayoutRecipe(templateId, preset.designStyleId).description}</small>
          </button>
        ))}
      </div>
      {expanded && (
        <p className={styles.note}>Changes layout and appearance · keeps your text and motion</p>
      )}
    </div>
  );
}
