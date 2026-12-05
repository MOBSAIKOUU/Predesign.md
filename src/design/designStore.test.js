/** Exercises saved-design restoration, invalid input handling, template switching, and selection-only updates. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDefaultDesign } from './createDefaultDesign';
import { designSchema } from './designSchema';
import { createDesignStorage, DESIGN_STORAGE_KEY } from './designStorage';
import { createDesignStore } from './useDesignStore';

function memoryStorage(initialValue) {
  const values = new Map(initialValue === undefined ? [] : [[DESIGN_STORAGE_KEY, initialValue]]);
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

afterEach(() => vi.useRealTimers());

describe('validated current-design state', () => {
  it('applies and restores a full palette without changing typography or element edits', () => {
    const storage = memoryStorage();
    const store = createDesignStore({ storage });
    store.getState().updateSystemStyle('baseFontSize', 16);
    store.getState().updateElementSettings('dashboard-title', {
      text: { heading: 'Sales' },
      styles: { textColor: '#112233' },
    });
    expect(typeof store.getState().applyPalette).toBe('function');
    store.getState().applyPalette('navy');
    store.getState().flushSave();
    const restored = createDesignStore({ storage }).getState().design;
    expect(restored.systemStyles).toMatchObject({
      primaryColor: '#1e40af',
      backgroundColor: '#f1f5f9',
      surfaceColor: '#ffffff',
      textColor: '#0f172a',
      mutedColor: '#475569',
      borderColor: '#cbd5e1',
      baseFontSize: 16,
    });
    expect(restored.elementSettings['dashboard-title']).toEqual({
      text: { heading: 'Sales' },
      styles: { textColor: '#112233' },
    });
  });

  it('restores a named webfont while rejecting an unsupported font', () => {
    const storage = memoryStorage();
    const store = createDesignStore({ storage });
    store.getState().updateSystemStyle('fontFamily', 'montserrat');
    expect(store.getState().design.systemStyles.fontFamily).toBe('montserrat');
    store.getState().updateSystemStyle('fontFamily', 'unrecognized-font');
    store.getState().flushSave();
    expect(createDesignStore({ storage }).getState().design.systemStyles.fontFamily).toBe(
      'montserrat',
    );
  });
  it('restores edits while keeping the selected element temporary', () => {
    const storage = memoryStorage();
    const store = createDesignStore({ storage });
    store.getState().updateSystemStyle('primaryColor', '#9c6cff');
    store.getState().selectElement('dashboard-title');
    store.getState().flushSave();
    const restored = createDesignStore({ storage }).getState();
    expect(restored.design.systemStyles.primaryColor).toBe('#9c6cff');
    expect(restored.selectedElementId).toBeNull();
    expect(JSON.parse(storage.getItem(DESIGN_STORAGE_KEY))).not.toHaveProperty('selectedElementId');
  });

  it('preserves styles but resets element edits and incompatible packs on template switch', () => {
    const store = createDesignStore({ storage: memoryStorage() });
    store.getState().updateSystemStyle('primaryColor', '#9c6cff');
    store
      .getState()
      .updateElementSettings('dashboard-title', { text: { heading: 'My dashboard' } });
    store.getState().toggleGuidancePack('dashboard-clarity');
    store.getState().toggleGuidancePack('typography');
    store.getState().selectElement('dashboard-title');
    store.getState().selectTemplate('mobile');
    expect(store.getState().design.systemStyles.primaryColor).toBe('#9c6cff');
    expect(store.getState().design.elementSettings).toEqual({});
    expect(store.getState().design.selectedGuidancePackIds).toEqual(['typography']);
    expect(store.getState().selectedElementId).toBeNull();
    store.getState().flushSave();
  });

  it('does not overwrite an unreadable saved document during initialization', () => {
    const storage = memoryStorage('{broken JSON');
    const store = createDesignStore({ storage });
    expect(store.getState().design.templateId).toBe('dashboard');
    expect(store.getState().saveStatus).toBe('invalid');
    expect(storage.getItem(DESIGN_STORAGE_KEY)).toBe('{broken JSON');
    store.getState().updateSystemStyle('primaryColor', '#9c6cff');
    store.getState().flushSave();
    expect(JSON.parse(storage.getItem(DESIGN_STORAGE_KEY)).systemStyles.primaryColor).toBe(
      '#9c6cff',
    );
  });

  it('allows editing and keeps an accurate status when storage is unavailable', () => {
    const storage = {
      getItem: () => {
        throw new Error('Blocked');
      },
      setItem: () => {
        throw new Error('Blocked');
      },
    };
    const store = createDesignStore({ storage });
    store.getState().updateSystemStyle('primaryColor', '#9c6cff');
    store.getState().flushSave();
    expect(store.getState().design.systemStyles.primaryColor).toBe('#9c6cff');
    expect(store.getState().saveStatus).toBe('unavailable');
  });

  it('does not persist selection-only changes', () => {
    vi.useFakeTimers();
    const storage = memoryStorage();
    const store = createDesignStore({ storage });
    store.getState().selectElement('dashboard-title');
    vi.runAllTimers();
    expect(storage.getItem(DESIGN_STORAGE_KEY)).toBeNull();
  });

  it('flushes the latest document instead of an earlier debounced edit', () => {
    vi.useFakeTimers();
    const storage = memoryStorage();
    const adapter = createDesignStorage({ storage, saveDelay: 250 });
    const first = createDefaultDesign();
    const second = { ...first, systemStyles: { ...first.systemStyles, primaryColor: '#9c6cff' } };
    adapter.scheduleSave(first);
    adapter.scheduleSave(second);
    adapter.flush();
    vi.runAllTimers();
    expect(JSON.parse(storage.getItem(DESIGN_STORAGE_KEY)).systemStyles.primaryColor).toBe(
      '#9c6cff',
    );
  });
});

describe('design validation', () => {
  it.each([
    [
      'unknown template',
      (design) => {
        design.templateId = 'missing';
      },
    ],
    [
      'unknown element',
      (design) => {
        design.elementSettings.missing = {};
      },
    ],
    [
      'unknown text field',
      (design) => {
        design.elementSettings['dashboard-title'] = { text: { unknown: 'Hello' } };
      },
    ],
    [
      'unsupported variant',
      (design) => {
        design.elementSettings['dashboard-title'] = { variant: 'hidden' };
      },
    ],
    [
      'out-of-range size',
      (design) => {
        design.systemStyles.baseFontSize = 300;
      },
    ],
    [
      'empty variant',
      (design) => {
        design.elementSettings['dashboard-title'] = { variant: '' };
      },
    ],
    [
      'invalid color',
      (design) => {
        design.systemStyles.primaryColor = 'url(script)';
      },
    ],
    [
      'incompatible guidance',
      (design) => {
        design.templateId = 'mobile';
        design.selectedGuidancePackIds = ['dashboard-clarity'];
      },
    ],
    [
      'future format',
      (design) => {
        design.schemaVersion = 99;
      },
    ],
  ])('rejects %s', (_label, change) => {
    const design = createDefaultDesign();
    change(design);
    expect(designSchema.safeParse(design).success).toBe(false);
  });
});
