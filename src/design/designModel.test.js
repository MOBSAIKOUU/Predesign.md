/** Verifies that template defaults and user changes resolve into the same complete design for preview and export. */
import { describe, expect, it } from 'vitest';
import { createDefaultDesign } from './createDefaultDesign';
import { resolveDesign } from './resolveDesign';

describe('resolved website design', () => {
  it('preserves a selected system color instead of replacing it with a template default', () => {
    const document = createDefaultDesign('dashboard');
    document.systemStyles.primaryColor = '#9c6cff';
    expect(resolveDesign(document).systemStyles.primaryColor).toBe('#9c6cff');
  });

  it('applies a text override only to its intended element', () => {
    const document = createDefaultDesign('dashboard');
    document.elementSettings['dashboard-title'] = { text: { heading: 'Inventory overview' } };
    const design = resolveDesign(document);
    expect(design.elements['dashboard-title'].text.heading).toBe('Inventory overview');
    expect(design.elements['dashboard-primary-button'].text.label).toBe('Create report');
  });

  it('keeps the complete fixed section sequence when an element is customized', () => {
    const document = createDefaultDesign('dashboard');
    document.elementSettings['dashboard-sidebar'] = { variant: 'compact' };
    expect(resolveDesign(document).template.sections.map((section) => section.id)).toEqual([
      'dashboard-sidebar',
      'dashboard-header',
      'dashboard-metrics',
      'dashboard-table',
    ]);
  });

  it('uses the iOS presentation frame for a mobile app-style design', () => {
    expect(resolveDesign(createDefaultDesign('mobile')).template.previewFrame).toBe('ios');
  });

  it('rejects an unknown template instead of rendering an unrelated default', () => {
    expect(() => createDefaultDesign('unknown-template')).toThrow(/template/i);
  });
});
