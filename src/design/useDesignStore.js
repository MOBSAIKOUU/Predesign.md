/** Owns the current design and temporary editor selection. Named actions validate edits; the storage adapter handles persistence. */
import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { createDefaultDesign } from './createDefaultDesign';
import { designSchema } from './designSchema';
import { createDesignStorage } from './designStorage';
import { getTemplate } from '../templates/templateCatalog';
import { guidancePacks } from '../guidance/guidancePacks';
import { colorPalettes } from './colorPalettes';
import { getStylePreset, getPresetSystemStyles } from './presets/presetCatalog';

export function createDesignStore({ storage } = {}) {
  let store;
  const persistence = createDesignStorage({
    storage,
    onStatusChange: (saveStatus) => store.setState({ saveStatus }),
  });
  const restored = persistence.load();

  function updateDocument(nextDesign, notice = '') {
    const result = designSchema.safeParse(nextDesign);
    if (!result.success) {
      store.setState({
        notice: 'That setting could not be applied. Please use a supported value.',
      });
      return;
    }
    store.setState({ design: result.data, notice });
  }

  store = createStore((set, get) => ({
    design: restored.document ?? createDefaultDesign(),
    selectedElementId: null,
    // A repeat click on the same element still needs to reveal its controls.
    selectionRequestCount: 0,
    activeEditorTab: 'design',
    // Playback is a temporary viewing preference, separate from exported motion settings.
    previewMotionReplayCount: 0,
    previewMotionPaused: false,
    saveStatus: restored.status,
    notice:
      restored.status === 'invalid'
        ? 'Your saved design could not be restored. You can start fresh; the old save stays untouched until you edit.'
        : '',

    selectElement(elementId) {
      const exists = getTemplate(get().design.templateId).elements.some(
        (element) => element.id === elementId,
      );
      if (elementId === null || exists)
        set({
          selectedElementId: elementId,
          activeEditorTab: 'design',
          selectionRequestCount: get().selectionRequestCount + 1,
        });
    },

    setEditorTab(tab) {
      if (tab === 'design' || tab === 'guidance') set({ activeEditorTab: tab });
    },

    clearNotice() {
      set({ notice: '' });
    },

    selectTemplate(templateId) {
      const previous = get().design;
      if (previous.templateId === templateId) return;
      const next = createDefaultDesign(templateId);
      next.systemStyles = { ...previous.systemStyles };
      next.motion = { ...previous.motion };
      next.selectedGuidancePackIds = previous.selectedGuidancePackIds.filter((packId) =>
        guidancePacks
          .find((pack) => pack.id === packId)
          ?.compatibleTemplateIds.includes(templateId),
      );
      const removedPacks =
        next.selectedGuidancePackIds.length !== previous.selectedGuidancePackIds.length;
      set({ selectedElementId: null, previewMotionPaused: false });
      updateDocument(
        next,
        removedPacks
          ? 'Template changed. Guidance that does not apply to this layout was deselected.'
          : 'Template changed. System styles are preserved; element settings start fresh.',
      );
    },

    applyPalette(paletteId) {
      const palette = colorPalettes.find((entry) => entry.id === paletteId);
      if (!palette) return;
      const current = get().design;
      updateDocument({
        ...current,
        systemStyles: { ...current.systemStyles, ...palette.colors },
      });
    },

    applyStylePreset(presetId) {
      const preset = getStylePreset(presetId);
      const current = get().design;
      if (!preset || preset.templateId !== current.templateId) return;
      updateDocument({
        ...current,
        presetId: preset.id,
        systemStyles: getPresetSystemStyles(preset),
        // Keep authored copy, but let the new design establish its own presentation.
        elementSettings: Object.fromEntries(
          Object.entries(current.elementSettings)
            .filter(([, settings]) => settings.text)
            .map(([id, settings]) => [id, { text: { ...settings.text } }]),
        ),
      });
      get().replayPreviewMotion();
    },

    updateSystemStyle(key, value) {
      const current = get().design;
      updateDocument({
        ...current,
        systemStyles: { ...current.systemStyles, [key]: value },
      });
    },

    updateMotion(key, value) {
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

    updateElementSettings(elementId, changes) {
      const current = get().design;
      const previous = current.elementSettings[elementId] ?? {};
      const next = { ...previous, ...changes };
      if (changes.text) next.text = { ...previous.text, ...changes.text };
      if (changes.styles) next.styles = { ...previous.styles, ...changes.styles };
      updateDocument({
        ...current,
        elementSettings: { ...current.elementSettings, [elementId]: next },
      });
    },

    toggleGuidancePack(packId) {
      const current = get().design;
      const selected = current.selectedGuidancePackIds;
      updateDocument({
        ...current,
        selectedGuidancePackIds: selected.includes(packId)
          ? selected.filter((id) => id !== packId)
          : [...selected, packId],
      });
    },

    restoreDefaults() {
      const current = get().design;
      const preset = getStylePreset(current.presetId);
      const next = createDefaultDesign(current.templateId);
      if (preset) {
        next.presetId = preset.id;
        next.systemStyles = getPresetSystemStyles(preset);
      }
      set({ selectedElementId: null, previewMotionPaused: false });
      updateDocument(next, 'The current design has been reset to its defaults.');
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
