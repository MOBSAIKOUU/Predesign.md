/** Verifies persistence, style changes, and migration of the previous page-design format. */
import { expect, it } from 'vitest';
import { createDefaultDesign } from './createDefaultDesign';
import { createStyleDocument } from './styleDocument';
import { DESIGN_STORAGE_KEY } from './designStorage';
import { createDesignStore } from './useDesignStore';

function memoryStorage(initialValue) {
  const values = new Map(initialValue === undefined ? [] : [[DESIGN_STORAGE_KEY, initialValue]]);
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

it('persists palette, heading font, and title across preview switches and reloads', () => {
  const storage = memoryStorage();
  const store = createDesignStore({ storage });
  store.getState().applyStylePreset('bento');
  store.getState().applyPalette('navy');
  store.getState().updateSystemStyle('fontFamily', 'montserrat');
  store.getState().updatePreviewTitle('Inventory');
  store.getState().selectPreview('platform');
  store.getState().flushSave();
  expect(createDesignStore({ storage }).getState().design).toMatchObject({
    styleId: 'bento',
    systemStyles: {
      primaryColor: '#3c5167',
      backgroundColor: '#f2efea',
      surfaceColor: '#fcfaf6',
      textColor: '#252a30',
      mutedColor: '#596269',
      borderColor: '#d9d4cb',
      fontFamily: 'montserrat',
    },
    preview: { layoutId: 'platform', title: 'Inventory' },
  });
});

it('recovers the selected direction, authored title, global colors, and motion from a version-one save', () => {
  const saved = createDefaultDesign('landing');
  saved.presetId = 'landing-play-lab';
  saved.systemStyles.primaryColor = '#123456';
  saved.elementSettings['landing-heading'] = {
    text: { heading: 'Inventory', description: 'Old body' },
  };
  saved.selectedGuidancePackIds = ['typography'];
  saved.motion = { profileId: 'gentle', intensity: 'expressive', speed: 'relaxed' };
  const serialized = JSON.stringify(saved);
  const storage = memoryStorage(serialized);
  const store = createDesignStore({ storage });

  expect(store.getState().design).toMatchObject({
    schemaVersion: 2,
    styleId: 'editorial',
    systemStyles: { primaryColor: '#123456' },
    motion: { profileId: 'fade', intensity: 'subtle', speed: 'standard' },
    preview: { layoutId: 'landing', title: 'Inventory' },
  });
  expect(storage.getItem(DESIGN_STORAGE_KEY)).toBe(serialized);
  store.getState().selectPreview('storefront');
  store.getState().flushSave();
  const updated = JSON.parse(storage.getItem(DESIGN_STORAGE_KEY));
  expect(updated.preview.title).toBe('Inventory');
  expect(updated).not.toHaveProperty('selectedGuidancePackIds');
  expect(JSON.stringify(updated)).not.toContain('Old body');
});

it('keeps a corrupt save untouched until a real edit', () => {
  const storage = memoryStorage('{broken JSON');
  const store = createDesignStore({ storage });
  expect(store.getState().saveStatus).toBe('invalid');
  store.getState().flushSave();
  expect(storage.getItem(DESIGN_STORAGE_KEY)).toBe('{broken JSON');
  store.getState().updatePreviewTitle('Fresh title');
  store.getState().flushSave();
  expect(JSON.parse(storage.getItem(DESIGN_STORAGE_KEY)).preview.title).toBe('Fresh title');
});

it('restores saved Technical settings under the Utilitarian direction', () => {
  const previous = createStyleDocument('minimalism', 'dashboard');
  previous.styleId = 'technical';
  previous.preview.title = 'Saved dashboard';
  previous.systemStyles.primaryColor = '#123456';
  previous.systemStyles.fontFamily = 'jetbrains-mono';
  const storage = memoryStorage(JSON.stringify(previous));

  expect(createDesignStore({ storage }).getState().design).toMatchObject({
    styleId: 'utilitarian',
    preview: { layoutId: 'dashboard', title: 'Saved dashboard' },
    systemStyles: { primaryColor: '#123456', fontFamily: 'jetbrains-mono' },
  });
});

it('rejects unsupported edits without replacing the active design', () => {
  const storage = memoryStorage();
  const store = createDesignStore({ storage });
  const initial = store.getState().design;
  store.getState().updateSystemStyle('fontFamily', 'unrecognized-font');
  store.getState().selectPreview('unknown-preview');
  expect(store.getState().design).toBe(initial);
  store.getState().flushSave();
  expect(storage.getItem(DESIGN_STORAGE_KEY)).toBeNull();
});

it('accepts edits even when local persistence fails', () => {
  const store = createDesignStore({
    storage: {
      getItem: () => null,
      setItem: () => {
        throw new Error('Storage quota');
      },
    },
  });
  store.getState().applyStylePreset('utilitarian');
  store.getState().flushSave();
  expect(store.getState().saveStatus).toBe('unavailable');
  expect(store.getState().design.styleId).toBe('utilitarian');
});

it('toggles and persists UI/UX principles and defaults older saves without principles', () => {
  const legacy = createStyleDocument('bento', 'dashboard');
  delete legacy.systemStyles.principles;
  const storage = memoryStorage(JSON.stringify(legacy));
  const store = createDesignStore({ storage });
  expect(store.getState().design.systemStyles.principles).toEqual([]);
  store.getState().togglePrinciple('squircle');
  store.getState().togglePrinciple('eight-point-grid');
  expect(store.getState().design.systemStyles.principles).toEqual(['squircle', 'eight-point-grid']);
  store.getState().togglePrinciple('squircle');
  store.getState().flushSave();
  expect(createDesignStore({ storage }).getState().design.systemStyles.principles).toEqual([
    'eight-point-grid',
  ]);
});

it('persists the optional Tonticons setting and defaults older saves to false', () => {
  const legacy = createStyleDocument('minimalism', 'landing');
  delete legacy.systemStyles.includeTonticons;
  const storage = memoryStorage(JSON.stringify(legacy));
  const store = createDesignStore({ storage });
  expect(store.getState().design.systemStyles.includeTonticons).toBe(false);
  store.getState().updateSystemStyle('includeTonticons', true);
  store.getState().flushSave();
  expect(createDesignStore({ storage }).getState().design.systemStyles.includeTonticons).toBe(true);
});

it('undoes any design change in reverse order, including reset', () => {
  const store = createDesignStore({ storage: memoryStorage() });
  const initial = store.getState().design;

  store.getState().updateSystemStyle('primaryColor', '#123456');
  store.getState().applyPalette('navy');
  store.getState().applyPalette('navy'); // no-op should not add a duplicate history entry
  store.getState().updateSystemStyle('fontFamily', 'montserrat');
  store.getState().updateSystemStyle('baseFontSize', 16);
  store.getState().updateSystemStyle('cornerRadius', 16);
  store.getState().updateSystemStyle('density', 'compact');
  store.getState().updateSystemStyle('shadow', 'elevated');
  store.getState().togglePrinciple('squircle');
  store.getState().updateSystemStyle('includeTonticons', true);
  store.getState().updateMotion('profileId', 'stagger');
  store.getState().selectPreview('dashboard');
  store.getState().applyStylePreset('editorial');
  store.getState().updatePreviewTitle('Custom title');
  store.getState().restoreDefaults();

  expect(store.getState().history).toHaveLength(14);

  store.getState().undo();
  expect(store.getState().design.preview.title).toBe('Custom title');
  expect(store.getState().design.styleId).toBe('editorial');

  store.getState().undo();
  expect(store.getState().design.preview.title).toBe(initial.preview.title);
  expect(store.getState().design.styleId).toBe('editorial');

  store.getState().undo();
  expect(store.getState().design.styleId).toBe(initial.styleId);
  expect(store.getState().design.preview.layoutId).toBe('dashboard');
  expect(store.getState().design.motion.profileId).toBe('stagger');
  expect(store.getState().design.systemStyles.includeTonticons).toBe(true);
  expect(store.getState().design.systemStyles.principles).toEqual(['squircle']);

  while (store.getState().history.length > 0) {
    store.getState().undo();
  }
  expect(store.getState().design).toEqual(initial);
  expect(store.getState().history).toHaveLength(0);
});

it('coalesces rapid color, slider, and title edits into one undo step per burst', () => {
  const store = createDesignStore({ storage: memoryStorage() });
  const initialColor = store.getState().design.systemStyles.primaryColor;
  const initialRadius = store.getState().design.systemStyles.cornerRadius;

  store.getState().updateSystemStyle('primaryColor', '#111111');
  store.getState().updateSystemStyle('primaryColor', '#222222');
  store.getState().updateSystemStyle('primaryColor', '#333333');
  expect(store.getState().history).toHaveLength(1);

  store.getState().updateSystemStyle('cornerRadius', 8);
  store.getState().updateSystemStyle('cornerRadius', 12);
  store.getState().updateSystemStyle('cornerRadius', 16);
  expect(store.getState().history).toHaveLength(2);

  store.getState().updatePreviewTitle('H');
  store.getState().updatePreviewTitle('He');
  store.getState().updatePreviewTitle('Hey');
  expect(store.getState().history).toHaveLength(3);

  store.getState().undo();
  expect(store.getState().design.preview.title).toBe('Project overview');

  store.getState().undo();
  expect(store.getState().design.systemStyles.cornerRadius).toBe(initialRadius);

  store.getState().undo();
  expect(store.getState().design.systemStyles.primaryColor).toBe(initialColor);
  expect(store.getState().history).toHaveLength(0);
});
