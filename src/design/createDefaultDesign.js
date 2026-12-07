/** Creates a fresh serializable design from template defaults without retaining any previous element edits. */
import { getTemplate } from '../templates/templateCatalog';
import { defaultMotion } from '../motion/motionProfiles';

export function createDefaultDesign(templateId = 'dashboard') {
  const template = getTemplate(templateId);
  return {
    schemaVersion: 1,
    templateId,
    presetId: null,
    motion: { ...defaultMotion },
    systemStyles: { ...template.defaultSystemStyles },
    elementSettings: {},
    selectedGuidancePackIds: [],
  };
}
