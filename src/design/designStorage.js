/** Loads and validates one local design, debounces saves, and reports storage failures without blocking the editor. */
import { styleDocumentSchema } from './styleDocument';

export const DESIGN_STORAGE_KEY = 'predesign.current-design';

function browserStorage() {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

export function createDesignStorage({
  storage = browserStorage(),
  onStatusChange = () => {},
  saveDelay = 250,
} = {}) {
  let pendingDocument = null;
  let saveTimer = null;

  function load() {
    try {
      if (!storage) return { document: null, status: 'unavailable' };
      const savedText = storage.getItem(DESIGN_STORAGE_KEY);
      if (savedText === null) return { document: null, status: 'empty' };
      const result = styleDocumentSchema.safeParse(JSON.parse(savedText));
      return result.success
        ? { document: result.data, status: 'saved' }
        : { document: null, status: 'invalid' };
    } catch (error) {
      return { document: null, status: error instanceof SyntaxError ? 'invalid' : 'unavailable' };
    }
  }

  function flush() {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (!pendingDocument) return;
    const documentToSave = pendingDocument;
    pendingDocument = null;
    try {
      if (!storage) throw new Error('Browser storage is unavailable.');
      const document = styleDocumentSchema.parse(documentToSave);
      storage.setItem(DESIGN_STORAGE_KEY, JSON.stringify(document));
      onStatusChange('saved');
    } catch {
      onStatusChange('unavailable');
    }
  }

  function scheduleSave(document) {
    pendingDocument = document;
    clearTimeout(saveTimer);
    onStatusChange('saving');
    saveTimer = setTimeout(flush, saveDelay);
  }

  return { load, scheduleSave, flush };
}
