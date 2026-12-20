/** Owns the selected style, preview preferences, playback, and safe local persistence. */
import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { colorPalettes } from './colorPalettes';
import { designPrincipleIds } from './designPrinciples';
import { createDesignStorage } from './designStorage';
import { getStyleDefaults, styleIds } from './styleDirections';
import { createStyleDocument, styleDocumentSchema } from './styleDocument';

export function createDesignStore({ storage } = {}) {
  let store;
  const persistence = createDesignStorage({
    storage,
    onStatusChange: (saveStatus) => store.setState({ saveStatus }),
  });
  const restored = persistence.load();

  function updateDocument(nextDesign, notice = '') {
    const result = styleDocumentSchema.safeParse(nextDesign);
    if (!result.success) {
      store.setState({ notice: 'Please use a supported value for that setting.' });
      return;
    }
    store.setState({ design: result.data, notice });
  }

  store = createStore((set, get) => ({
    design: restored.document ?? createStyleDocument(),
    previewMotionReplayCount: 0,
    previousStyle: null,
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
      updateDocument({ ...current, preview: { ...current.preview, title } });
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
      set({ previousStyle: { styleId: current.styleId, systemStyles: current.systemStyles } });
      updateDocument({ ...current, styleId, systemStyles: getStyleDefaults(styleId) });
      get().replayPreviewMotion();
    },

    undoStyleChange() {
      const { previousStyle, design } = get();
      if (!previousStyle) return;
      updateDocument({ ...design, ...previousStyle });
      set({ previousStyle: null });
      get().replayPreviewMotion();
    },

    updateSystemStyle(key, value) {
      const current = get().design;
      updateDocument({ ...current, systemStyles: { ...current.systemStyles, [key]: value } });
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
      set({ previousStyle: null });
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
