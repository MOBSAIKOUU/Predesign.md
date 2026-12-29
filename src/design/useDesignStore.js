/** Owns the selected style, preview preferences, playback, and safe local persistence. */
import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { colorPalettes } from './colorPalettes';
import { designPrincipleIds } from './designPrinciples';
import { createDesignStorage } from './designStorage';
import { getStyleDefaults, styleIds } from './styleDirections';
import { createStyleDocument, styleDocumentSchema } from './styleDocument';

const MAX_HISTORY = 50;
const COALESCE_MS = 400;
const coalescedSystemStyleKeys = new Set([
  'primaryColor',
  'backgroundColor',
  'surfaceColor',
  'textColor',
  'mutedColor',
  'borderColor',
  'baseFontSize',
  'cornerRadius',
]);

export function createDesignStore({ storage } = {}) {
  let store;
  let lastEditKey = null;
  let lastEditTime = 0;
  const persistence = createDesignStorage({
    storage,
    onStatusChange: (saveStatus) => store.setState({ saveStatus }),
  });
  const restored = persistence.load();

  function updateDocument(
    nextDesign,
    notice = '',
    { recordHistory = true, coalesceKey = null } = {},
  ) {
    const result = styleDocumentSchema.safeParse(nextDesign);
    if (!result.success) {
      store.setState({ notice: 'Please use a supported value for that setting.' });
      return false;
    }
    const current = store.getState();
    const changed = JSON.stringify(result.data) !== JSON.stringify(current.design);
    let history = current.history;
    if (recordHistory && changed) {
      const now = Date.now();
      const shouldCoalesce =
        coalesceKey !== null && coalesceKey === lastEditKey && now - lastEditTime < COALESCE_MS;
      if (!shouldCoalesce) {
        history = [...current.history.slice(-(MAX_HISTORY - 1)), current.design];
      }
      lastEditKey = coalesceKey;
      lastEditTime = now;
    } else if (!recordHistory) {
      lastEditKey = null;
      lastEditTime = 0;
    }
    store.setState({ design: result.data, history, notice });
    return changed;
  }

  store = createStore((set, get) => ({
    design: restored.document ?? createStyleDocument(),
    history: [],
    previewMotionReplayCount: 0,
    previewMotionActive: false,
    setMotionActive: (previewMotionActive) => set({ previewMotionActive }),
    previewMotionPaused: false,
    saveStatus: restored.status,
    notice:
      restored.status === 'invalid'
        ? 'Your saved design could not be restored. The previous save is kept until you edit.'
        : '',

    showNotice: (notice) => set({ notice }),
    clearNotice() {
      set({ notice: '' });
    },

    selectPreview(layoutId) {
      const current = get().design;
      if (current.preview.layoutId === layoutId) return;
      updateDocument({ ...current, preview: { ...current.preview, layoutId } });
      set({ previewMotionPaused: false });
    },

    updatePreviewTitle(title) {
      const current = get().design;
      if (current.preview.title === title) return;
      updateDocument({ ...current, preview: { ...current.preview, title } }, '', {
        coalesceKey: 'preview:title',
      });
    },

    applyPalette(paletteId) {
      const palette = colorPalettes.find((entry) => entry.id === paletteId);
      if (!palette) return;
      const current = get().design;
      updateDocument({ ...current, systemStyles: { ...current.systemStyles, ...palette.colors } });
    },

    applyStylePreset(styleId) {
      const current = get().design;
      if (!styleIds.includes(styleId) || current.styleId === styleId) return;
      if (updateDocument({ ...current, styleId, systemStyles: getStyleDefaults(styleId) })) {
        get().replayPreviewMotion();
      }
    },

    undo() {
      const { history, design } = get();
      if (history.length === 0) return;
      const previous = history[history.length - 1];
      set({ history: history.slice(0, -1), previewMotionPaused: false });
      updateDocument(previous, '', { recordHistory: false });
      if (previous.styleId !== design.styleId) {
        get().replayPreviewMotion();
      }
    },

    updateSystemStyle(key, value) {
      const current = get().design;
      if (current.systemStyles[key] === value) return;
      updateDocument({ ...current, systemStyles: { ...current.systemStyles, [key]: value } }, '', {
        coalesceKey: coalescedSystemStyleKeys.has(key) ? `systemStyle:${key}` : null,
      });
    },

    togglePrinciple(principleId) {
      if (!designPrincipleIds.includes(principleId)) return;
      const current = get().design;
      const activeSet = new Set(current.systemStyles.principles);
      if (activeSet.has(principleId)) activeSet.delete(principleId);
      else activeSet.add(principleId);
      const principles = designPrincipleIds.filter((id) => activeSet.has(id));
      updateDocument({ ...current, systemStyles: { ...current.systemStyles, principles } });
    },

    updateMotion(key, value) {
      set({ previewMotionPaused: false });
      const current = get().design;
      updateDocument({
        ...current,
        motion: {
          ...current.motion,
          ...(key === 'profileId' ? { intensity: 'subtle' } : {}),
          [key]: value,
        },
      });
    },

    replayPreviewMotion() {
      set({
        previewMotionReplayCount: get().previewMotionReplayCount + 1,
        previewMotionPaused: false,
      });
    },

    togglePreviewMotionPaused() {
      set({ previewMotionPaused: !get().previewMotionPaused });
    },

    restoreDefaults() {
      const current = get().design;
      set({ previewMotionPaused: false });
      updateDocument(
        createStyleDocument(current.styleId, current.preview.layoutId),
        'The current style and preview title have been reset.',
      );
    },

    flushSave: () => persistence.flush(),
  }));

  store.subscribe((current, previous) => {
    if (current.design !== previous.design) persistence.scheduleSave(current.design);
  });
  return store;
}

export const designStore = createDesignStore();

export function useDesignStore(selector) {
  return useStore(designStore, selector);
}
