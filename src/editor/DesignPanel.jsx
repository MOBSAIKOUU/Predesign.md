/** Presents global style choices before preview controls and reusable appearance settings. */
import { RotateCcw } from 'lucide-react';
import { useDesignStore } from '../design/useDesignStore';
import { styleDirections } from '../design/styleDirections';
import { defaultPreviewTitle, previewTitleLimit } from '../design/styleDocument';
import { previewLayouts } from '../preview/previewLayouts';
import SystemStyleControls from './SystemStyleControls';
import MotionControls from './MotionControls';
import styles from './DesignPanel.module.css';

function StyleChoices({ styleId, onChange }) {
  return (
    <fieldset className={styles.styleChoices}>
      <legend>UI style</legend>
      {Object.entries(styleDirections).map(([id, direction]) => (
        <label key={id} className={styles.styleChoice}>
          <input
            type="radio"
            name="ui-style"
            aria-label={direction.label}
            value={id}
            checked={styleId === id}
            onChange={() => onChange(id)}
          />
          <span
            className={styles.styleSample}
            data-direction={id}
            style={{
              '--sample-accent': direction.colors.primaryColor,
              '--sample-paper': direction.colors.backgroundColor,
              '--sample-ink': direction.colors.textColor,
            }}
            aria-hidden="true"
          >
            Aa
          </span>
          <span className={styles.choiceCaption}>
            <strong>{direction.label}</strong>
            <small>{direction.description}</small>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

function PreviewSettings({ preview, onLayoutChange, onTitleChange }) {
  return (
    <section className={styles.section} aria-labelledby="preview-settings-heading">
      <div className={styles.sectionTitle}>
        <h2 id="preview-settings-heading">Preview</h2>
      </div>
      <label className={styles.field}>
        <span className={styles.fieldLabel}>Preview layout</span>
        <select value={preview.layoutId} onChange={(event) => onLayoutChange(event.target.value)}>
          {Object.entries(previewLayouts).map(([id, layout]) => (
            <option key={id} value={id}>
              {layout.label}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.field}>
        <span className={styles.fieldLabel}>Preview title</span>
        <input
          type="text"
          maxLength={previewTitleLimit}
          placeholder={defaultPreviewTitle}
          value={preview.title}
          onChange={(event) => onTitleChange(event.target.value)}
          aria-describedby="preview-title-note"
        />
      </label>
      <p id="preview-title-note" className={styles.smallNote}>
        Visible in the preview only.
      </p>
    </section>
  );
}

export default function DesignPanel() {
  const document = useDesignStore((state) => state.design);
  const applyStylePreset = useDesignStore((state) => state.applyStylePreset);
  const selectPreview = useDesignStore((state) => state.selectPreview);
  const updatePreviewTitle = useDesignStore((state) => state.updatePreviewTitle);
  const updateSystemStyle = useDesignStore((state) => state.updateSystemStyle);
  const applyPalette = useDesignStore((state) => state.applyPalette);
  const restoreDefaults = useDesignStore((state) => state.restoreDefaults);
  const updateMotion = useDesignStore((state) => state.updateMotion);
  const replayPreviewMotion = useDesignStore((state) => state.replayPreviewMotion);
  const togglePreviewMotionPaused = useDesignStore((state) => state.togglePreviewMotionPaused);
  const previewMotionPaused = useDesignStore((state) => state.previewMotionPaused);

  return (
    <aside className={styles.panel} aria-label="Design controls" data-editor-chrome>
      <div className={styles.panelHeader}>
        <h1>Visual direction</h1>
        <button
          className={styles.iconButton}
          type="button"
          aria-label="Reset current design"
          title="Reset current design"
          onClick={restoreDefaults}
        >
          <RotateCcw size={16} />
        </button>
      </div>
      <div className={styles.panelScroll}>
        <StyleChoices styleId={document.styleId} onChange={applyStylePreset} />
        <PreviewSettings
          preview={document.preview}
          onLayoutChange={selectPreview}
          onTitleChange={updatePreviewTitle}
        />
        <SystemStyleControls
          systemStyles={document.systemStyles}
          onStyleChange={updateSystemStyle}
          onPaletteChange={applyPalette}
        >
          <MotionControls
            motion={document.motion}
            paused={previewMotionPaused}
            onMotionChange={updateMotion}
            onReplay={replayPreviewMotion}
            onTogglePaused={togglePreviewMotionPaused}
          />
        </SystemStyleControls>
      </div>
    </aside>
  );
}
