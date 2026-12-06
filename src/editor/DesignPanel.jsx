/** Connects design controls to named store actions and reveals the correct controls when a preview element is selected. */
import { useEffect, useRef } from 'react';
import { Check, LockKeyhole, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useDesignStore } from '../design/useDesignStore';
import { resolveDesign } from '../design/resolveDesign';
import TemplatePicker from './TemplatePicker';
import SystemStyleControls from './SystemStyleControls';
import ElementControls from './ElementControls';
import GuidancePackPicker from './GuidancePackPicker';
import styles from './DesignPanel.module.css';

export default function DesignPanel() {
  const document = useDesignStore((state) => state.design);
  const selectedElementId = useDesignStore((state) => state.selectedElementId);
  const selectionRequestCount = useDesignStore((state) => state.selectionRequestCount);
  const activeTab = useDesignStore((state) => state.activeEditorTab);
  const selectTemplate = useDesignStore((state) => state.selectTemplate);
  const updateSystemStyle = useDesignStore((state) => state.updateSystemStyle);
  const applyPalette = useDesignStore((state) => state.applyPalette);
  const updateElementSettings = useDesignStore((state) => state.updateElementSettings);
  const selectElement = useDesignStore((state) => state.selectElement);
  const toggleGuidancePack = useDesignStore((state) => state.toggleGuidancePack);
  const setEditorTab = useDesignStore((state) => state.setEditorTab);
  const restoreDefaults = useDesignStore((state) => state.restoreDefaults);
  const selectedControlsRef = useRef(null);
  const design = resolveDesign(document);
  const selectedElement = design.elements[selectedElementId];

  useEffect(() => {
    if (!selectedElementId || activeTab !== 'design') return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    selectedControlsRef.current?.focus({ preventScroll: true });
    selectedControlsRef.current?.scrollIntoView?.({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [selectedElementId, selectionRequestCount, activeTab]);

  return (
    <aside className={styles.panel} aria-label="Design controls">
      <div className={styles.panelHeader}>
        <div>
          <span className={styles.eyebrow}>DESIGN AREA</span>
          <h1>Page settings</h1>
        </div>
      </div>
      <div className={styles.tabRow}>
        <div className={styles.tabs} role="tablist" aria-label="Editor panels">
          <button
            type="button"
            role="tab"
            id="design-tab"
            aria-controls="design-controls"
            aria-selected={activeTab === 'design'}
            onClick={() => setEditorTab('design')}
          >
            <SlidersHorizontal size={13} />
            Design
          </button>
          <button
            type="button"
            role="tab"
            id="guidance-tab"
            aria-controls="guidance-controls"
            aria-selected={activeTab === 'guidance'}
            onClick={() => setEditorTab('guidance')}
          >
            <Sparkles size={13} />
            Guidance<span>{document.selectedGuidancePackIds.length}</span>
          </button>
        </div>
        <button
          className={styles.iconButton}
          type="button"
          aria-label="Reset current design"
          title="Reset current design"
          onClick={restoreDefaults}
        >
          <RotateCcw size={14} />
        </button>
      </div>
      <div className={styles.panelScroll}>
        {activeTab === 'design' ? (
          <div role="tabpanel" id="design-controls" aria-labelledby="design-tab">
            <TemplatePicker templateId={document.templateId} onTemplateChange={selectTemplate} />
            <SystemStyleControls
              systemStyles={document.systemStyles}
              onStyleChange={updateSystemStyle}
              onPaletteChange={applyPalette}
            />
            <ElementControls
              controlsRef={selectedControlsRef}
              element={selectedElement ?? null}
              systemStyles={design.systemStyles}
              onSettingsChange={(changes) => updateElementSettings(selectedElementId, changes)}
              onClearSelection={() => selectElement(null)}
            />
          </div>
        ) : (
          <div role="tabpanel" id="guidance-controls" aria-labelledby="guidance-tab">
            <GuidancePackPicker
              templateId={document.templateId}
              selectedPackIds={document.selectedGuidancePackIds}
              onTogglePack={toggleGuidancePack}
            />
          </div>
        )}
      </div>
      <div className={styles.panelFooter}>
        <span>
          <LockKeyhole size={11} />
          Stored in this browser
        </span>
        <small>
          <Check size={10} />
          No account needed
        </small>
      </div>
    </aside>
  );
}
