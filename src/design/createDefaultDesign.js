/** Creates a fresh serializable design from template defaults without retaining any previous element edits. */
import { getTemplate } from '../templates/templateCatalog';

export function createDefaultDesign(templateId = 'dashboard') {
  const template = getTemplate(templateId);
  return {
    schemaVersion: 1,
    templateId,
    systemStyles: { ...template.defaultSystemStyles },
    elementSettings: {},
    selectedGuidancePackIds: [],
  };
}
