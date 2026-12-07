/** Verifies additive save compatibility and preset changes that preserve authored content and unrelated settings. */
import { describe, expect, it } from 'vitest';
import { createDefaultDesign } from './createDefaultDesign';
import { designSchema } from './designSchema';
import { createDesignStore } from './useDesignStore';
import { createDesignStorage, DESIGN_STORAGE_KEY } from './designStorage';
import {
  getPresetsForTemplate,
  stylePresets,
  getPresetSystemStyles,
} from './presets/presetCatalog';

function memoryStorage(savedDesign) {
  const values = new Map(savedDesign ? [[DESIGN_STORAGE_KEY, JSON.stringify(savedDesign)]] : []);
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

describe('style presets and motion state', () => {
  it('applies every catalog design with its own appearance defaults', () => {
    expect(stylePresets).toHaveLength(70);
    for (const preset of stylePresets) {
      const store = createDesignStore({ storage: memoryStorage() });
      store.getState().selectTemplate(preset.templateId);
      store.getState().updateSystemStyle('baseFontSize', 17);
      store.getState().updateSystemStyle('cornerRadius', 20);
      store.getState().updateSystemStyle('density', 'compact');
      store.getState().updateSystemStyle('shadow', 'elevated');
      store.getState().applyStylePreset(preset.id);
      const design = store.getState().design;
      expect(designSchema.safeParse(design).success).toBe(true);
      expect(design.systemStyles).toEqual(getPresetSystemStyles(preset));
      expect(design.motion).toEqual({
        profileId: 'fade',
        intensity: 'off',
        speed: 'standard',
      });
      expect(design.presetId).toBe(preset.id);
      store.getState().flushSave();
    }
  });

  it('preserves text, element overrides, guidance, and independent motion after manual edits', () => {
    const storage = memoryStorage();
    const store = createDesignStore({ storage });
    const preset = getPresetsForTemplate('dashboard')[0];
    store.getState().updateElementSettings('dashboard-title', {
      text: { heading: 'Quarterly outlook' },
      styles: { textColor: '#123456' },
    });
    store.getState().toggleGuidancePack('typography');
    store.getState().applyStylePreset(preset.id);
    store.getState().updateSystemStyle('cornerRadius', 8);
    expect(store.getState().design.presetId).toBe(preset.id);
    store.getState().updateMotion('profileId', 'fade');
    expect(store.getState().design.presetId).toBe(preset.id);
    store.getState().updateSystemStyle('fontFamily', 'courier');
    expect(store.getState().design).toMatchObject({
      presetId: preset.id,
      motion: { profileId: 'fade' },
      elementSettings: {
        'dashboard-title': {
          text: { heading: 'Quarterly outlook' },
        },
      },
      selectedGuidancePackIds: ['typography'],
    });
    store.getState().applyStylePreset(preset.id);
    store.getState().applyPalette('navy');
    expect(store.getState().design.presetId).toBe(preset.id);
    store.getState().applyStylePreset(preset.id);
    store.getState().flushSave();
    expect(createDesignStore({ storage }).getState().design).toEqual(store.getState().design);
  });

  it('rejects cross-family and missing presets, and clears family identity on layout switches', () => {
    const store = createDesignStore({ storage: memoryStorage() });
    const dashboardPreset = getPresetsForTemplate('dashboard')[0];
    const mobilePreset = getPresetsForTemplate('mobile')[0];
    const original = structuredClone(store.getState().design);
    store.getState().applyStylePreset('missing');
    store.getState().applyStylePreset(mobilePreset.id);
    expect(store.getState().design).toEqual(original);
    expect(designSchema.safeParse({ ...original, presetId: mobilePreset.id }).success).toBe(false);
    expect(designSchema.safeParse({ ...original, presetId: 'missing' }).success).toBe(false);
    store.getState().applyStylePreset(dashboardPreset.id);
    const appearance = { ...store.getState().design.systemStyles };
    const motion = { ...store.getState().design.motion };
    store.getState().selectTemplate('mobile');
    expect(store.getState().design).toMatchObject({
      presetId: null,
      systemStyles: appearance,
      motion,
    });
    store.getState().restoreDefaults();
    expect(store.getState().design).toEqual(createDefaultDesign('mobile'));
    store.getState().flushSave();
  });

  it('restores an older design without replacing its colors, text, or typeface', () => {
    const legacyDesign = createDefaultDesign();
    delete legacyDesign.presetId;
    delete legacyDesign.motion;
    legacyDesign.systemStyles.primaryColor = '#123456';
    legacyDesign.systemStyles.fontFamily = 'merriweather';
    legacyDesign.elementSettings['dashboard-title'] = { text: { heading: 'My saved work' } };
    const restored = createDesignStorage({ storage: memoryStorage(legacyDesign) }).load();
    expect(restored.status).toBe('saved');
    expect(restored.document).toMatchObject({
      presetId: null,
      motion: { profileId: 'fade', intensity: 'off', speed: 'standard' },
      systemStyles: { primaryColor: '#123456', fontFamily: 'merriweather' },
      elementSettings: { 'dashboard-title': { text: { heading: 'My saved work' } } },
    });
  });

  it('keeps playback controls temporary and validates independent motion edits', () => {
    const storage = memoryStorage();
    const store = createDesignStore({ storage });
    expect(typeof store.getState().updateMotion).toBe('function');
    store.getState().updateMotion('intensity', 'subtle');
    store.getState().updateMotion('profileId', 'stagger');
    store.getState().updateMotion('speed', 'standard');
    const configured = structuredClone(store.getState().design);
    store.getState().updateMotion('intensity', 'unlimited');
    expect(store.getState().design).toEqual(configured);
    store.getState().replayPreviewMotion();
    store.getState().togglePreviewMotionPaused();
    expect(store.getState().previewMotionReplayCount).toBe(1);
    expect(store.getState().previewMotionPaused).toBe(true);
    store.getState().flushSave();
    const restored = createDesignStore({ storage }).getState();
    expect(restored.design).toEqual(configured);
    expect(restored.previewMotionPaused).toBe(false);
    expect(restored.previewMotionReplayCount).toBe(0);
    expect(JSON.parse(storage.getItem(DESIGN_STORAGE_KEY))).not.toHaveProperty(
      'previewMotionPaused',
    );
  });

  it('rejects unknown motion profiles and unexpected motion fields', () => {
    const design = createDefaultDesign();
    expect(
      designSchema.safeParse({
        ...design,
        motion: { profileId: 'missing', intensity: 'off', speed: 'standard' },
      }).success,
    ).toBe(false);
    expect(
      designSchema.safeParse({
        ...design,
        motion: { profileId: 'fade', intensity: 'off', speed: 'standard', loop: true },
      }).success,
    ).toBe(false);
  });
});
