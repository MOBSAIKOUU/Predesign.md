/** Lists the available templates and provides a single explicit lookup shared by validation, preview, and export. */
import { dashboardTemplate } from './dashboard/dashboardTemplate';
import { platformTemplate } from './platform/platformTemplate';
import { mobileTemplate } from './mobile/mobileTemplate';
import { pageTemplateDefinitions } from './pages/pageTemplateDefinitions';
import { createPageTemplate } from './pages/createPageTemplate';

export const templateCatalog = [
  dashboardTemplate,
  platformTemplate,
  mobileTemplate,
  ...pageTemplateDefinitions.map(createPageTemplate),
];

export function getTemplate(templateId) {
  const template = templateCatalog.find((entry) => entry.id === templateId);
  if (!template) throw new Error(`Unsupported template: ${templateId}`);
  return template;
}
