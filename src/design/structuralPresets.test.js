/** Protects structural identity, authored content, and save migration across the seventy designs. */
import { describe, expect, it } from 'vitest';
import { createDefaultDesign } from './createDefaultDesign';
import { createDesignStore } from './useDesignStore';
import { resolveDesign } from './resolveDesign';
import { designSchema } from './designSchema';
import { stylePresets, getPresetSystemStyles } from './presets/presetCatalog';

const storage = () => ({ getItem: () => null, setItem: () => {} });

describe('structural design presets', () => {
  it('resolves every stable preset to a unique family recipe and material', () => {
    const recipes = new Set();
    for (const preset of stylePresets) {
      const design = resolveDesign({
        ...createDefaultDesign(preset.templateId),
        presetId: preset.id,
      });
      expect(design.layout.templateId).toBe(preset.templateId);
      expect(design.layout.designStyleId).toBe(preset.designStyleId);
      expect(design.layout.layoutRules.length).toBeGreaterThan(1);
      expect(design.layout.responsiveRules.length).toBeGreaterThan(0);
      expect(design.material.label).toBeTruthy();
      recipes.add(design.layout.id);
    }
    expect(recipes.size).toBe(70);
    expect(resolveDesign(createDefaultDesign()).layout).toBeNull();
  });

  it('applies appearance defaults, clears presentation overrides, and keeps text, selection, guidance and motion', () => {
    const store = createDesignStore({ storage: storage() });
    const preset = stylePresets[5];
    store.getState().updateElementSettings('dashboard-title', {
      text: { heading: 'Quarterly outlook' },
      styles: { textColor: '#123456' },
    });
    store.getState().selectElement('dashboard-title');
    store.getState().toggleGuidancePack('typography');
    store.getState().updateMotion('profileId', 'slide');
    store.getState().applyStylePreset(preset.id);
    expect(store.getState().design).toMatchObject({
      presetId: preset.id,
      systemStyles: getPresetSystemStyles(preset),
      motion: { profileId: 'slide', intensity: 'subtle' },
      elementSettings: { 'dashboard-title': { text: { heading: 'Quarterly outlook' } } },
      selectedGuidancePackIds: ['typography'],
    });
    expect(store.getState().design.elementSettings['dashboard-title'].styles).toBeUndefined();
    expect(store.getState().selectedElementId).toBe('dashboard-title');
    store.getState().flushSave();
  });

  it('keeps the selected geometry through all global edits and resets to that design', () => {
    const store = createDesignStore({ storage: storage() });
    const preset = stylePresets[0];
    store.getState().applyStylePreset(preset.id);
    store.getState().applyPalette('navy');
    store.getState().updateSystemStyle('fontFamily', 'courier');
    store.getState().updateSystemStyle('cornerRadius', 24);
    store.getState().updateMotion('profileId', 'stagger');
    expect(store.getState().design.presetId).toBe(preset.id);
    store.getState().restoreDefaults();
    expect(store.getState().design).toMatchObject({
      presetId: preset.id,
      systemStyles: getPresetSystemStyles(preset),
      elementSettings: {},
      motion: { intensity: 'off' },
    });
    store.getState().flushSave();
  });

  it('adopts structural recipes for old preset saves while keeping their authored values', () => {
    const saved = { ...createDefaultDesign(), presetId: stylePresets[2].id };
    saved.systemStyles.fontFamily = 'courier';
    saved.elementSettings['dashboard-title'] = { text: { heading: 'Saved title' } };
    saved.motion = { profileId: 'cinematic', intensity: 'expressive', speed: 'relaxed' };
    const restored = designSchema.parse(saved);
    expect(resolveDesign(restored).layout.designStyleId).toBe('glass');
    expect(restored.systemStyles.fontFamily).toBe('courier');
    expect(restored.elementSettings).toEqual(saved.elementSettings);
    expect(restored.motion).toEqual({ profileId: 'fade', intensity: 'subtle', speed: 'standard' });
  });
});
