/** Presents global style choices before preview controls and reusable appearance settings. */
import { useState } from 'react';
import { fontOptions } from '../design/fontOptions';
import { ArrowLeft, Check, ChevronDown, ChevronUp, Image, Palette, Refresh } from 'tonticons-react';
import { useDesignStore } from '../design/useDesignStore';
import { styleDirections } from '../design/styleDirections';
import { defaultPreviewTitle, previewTitleLimit } from '../design/styleDocument';
import { previewLayouts } from '../preview/previewLayouts';
import SystemStyleControls from './SystemStyleControls';
import MotionControls from './MotionControls';
import fields from './EditorFields.module.css';
import styles from './DesignPanel.module.css';

function StyleChoices({ styleId, onChange }) {
  return (
    <fieldset className={styles.styleChoices}>
      <legend>
        <Palette variant="glass" size={16} aria-hidden="true" />
        UI style
      </legend>
      {Object.entries(styleDirections).map(([id, direction]) => (
        <label key={id} className={styles.styleChoice}>
          <input
            type="radio"
            name="ui-style"
            aria-label={direction.label}
            aria-describedby={id + '-description'}
            value={id}
            checked={styleId === id}
            onChange={() => onChange(id)}
          />
          <span
            className={styles.styleSample}
            data-direction={id}
            style={{
              fontFamily: fontOptions[direction.defaults.fontFamily].family,
              fontWeight: direction.type.weight,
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
            <small id={id + '-description'}>{direction.description}</small>
          </span>
          {styleId === id && (
            <Check className={styles.selectedMark} variant="glass" size={15} aria-hidden="true" />
          )}
        </label>
      ))}
    </fieldset>
  );
}

function PreviewSettings({ preview, onLayoutChange, onTitleChange }) {
  return (
    <section className={fields.section} aria-labelledby="preview-settings-heading">
      <div className={fields.sectionTitle}>
        <h2 id="preview-settings-heading">
          <Image variant="glass" size={16} aria-hidden="true" />
          Preview
        </h2>
        <span className={fields.badge}>Preview only</span>
      </div>
      <label className={fields.field}>
        <span className={fields.fieldLabel}>Preview layout</span>
        <select value={preview.layoutId} onChange={(event) => onLayoutChange(event.target.value)}>
          {Object.entries(previewLayouts).map(([id, layout]) => (
            <option key={id} value={id}>
              {layout.label}
            </option>
          ))}
        </select>
      </label>
      <label className={fields.field}>
        <span className={fields.fieldLabel}>Preview title</span>
        <input
          type="text"
          maxLength={previewTitleLimit}
          placeholder={defaultPreviewTitle}
          value={preview.title}
          onChange={(event) => onTitleChange(event.target.value)}
        />
      </label>
    </section>
  );
}

export default function DesignPanel() {
  const [view, setView] = useState('split');
  const previousStyle = useDesignStore((state) => state.previousStyle);
  const undoStyle = useDesignStore((state) => state.undoStyleChange);
  const active = useDesignStore((state) => state.previewMotionActive);
  const document = useDesignStore((state) => state.design);
  const applyStylePreset = useDesignStore((state) => state.applyStylePreset);
  const selectPreview = useDesignStore((state) => state.selectPreview);
  const updatePreviewTitle = useDesignStore((state) => state.updatePreviewTitle);
  const updateSystemStyle = useDesignStore((state) => state.updateSystemStyle);
  const togglePrinciple = useDesignStore((state) => state.togglePrinciple);
  const applyPalette = useDesignStore((state) => state.applyPalette);
  const restoreDefaults = useDesignStore((state) => state.restoreDefaults);
  const updateMotion = useDesignStore((state) => state.updateMotion);
  const replayPreviewMotion = useDesignStore((state) => state.replayPreviewMotion);
  const togglePreviewMotionPaused = useDesignStore((state) => state.togglePreviewMotionPaused);
  const previewMotionPaused = useDesignStore((state) => state.previewMotionPaused);

  return (
    <aside
      data-view={view}
      className={styles.panel}
      aria-label="Design controls"
      data-editor-chrome
    >
      <div className={styles.panelHeader}>
        <h1>Design Palette</h1>
        {previousStyle && (
          <button
            type="button"
            className={styles.iconButton}
            onClick={undoStyle}
            title={'Restore ' + styleDirections[previousStyle.styleId].label}
            aria-label="Undo style change"
            >
              <ArrowLeft variant="glass" size={16} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          className={styles.viewButton}
          aria-pressed={view === 'controls'}
          aria-label="Expand controls"
          onClick={() => setView(view === 'controls' ? 'split' : 'controls')}
        >
          {view === 'controls' ? (
            <ChevronUp variant="glass" size={16} aria-hidden="true" />
          ) : (
            <ChevronDown variant="glass" size={16} aria-hidden="true" />
          )}
          Controls
        </button>
        <button
          type="button"
          className={styles.viewButton}
          aria-pressed={view === 'preview'}
          aria-label="Expand preview"
          onClick={() => setView(view === 'preview' ? 'split' : 'preview')}
        >
          {view === 'preview' ? (
            <ChevronDown variant="glass" size={16} aria-hidden="true" />
          ) : (
            <ChevronUp variant="glass" size={16} aria-hidden="true" />
          )}
          Preview
        </button>
        <button
          className={styles.iconButton}
          type="button"
          aria-label="Reset current design"
          title="Reset current design"
          onClick={restoreDefaults}
        >
          <Refresh variant="glass" size={16} trigger="click" aria-hidden="true" />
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
          direction={styleDirections[document.styleId]}
          systemStyles={document.systemStyles}
          onStyleChange={updateSystemStyle}
          onPrincipleToggle={togglePrinciple}
          onPaletteChange={applyPalette}
        >
          <MotionControls
            active={active}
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
