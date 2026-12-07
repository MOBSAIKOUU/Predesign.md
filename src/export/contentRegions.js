/** Names website regions independently of their editable labels and records actual entrance grouping. */
const structuralLabels = {
  'dashboard-sidebar': 'Workspace navigation',
  'dashboard-header': 'Workspace utility bar',
  'dashboard-metrics': 'Metrics and activity chart',
  'platform-navigation': 'Workspace navigation',
  'mobile-navigation': 'App navigation',
};

export function getRegionLabel(design, elementId) {
  const element = design.elements[elementId];
  return (design.layout && structuralLabels[elementId]) || element.label;
}

export function getEntranceRegionIds({ template, layout }) {
  switch (template.id) {
    case 'dashboard':
      return [
        'dashboard-sidebar',
        'dashboard-header',
        'dashboard-title',
        'dashboard-primary-button',
        'dashboard-metrics',
        ...(!layout ? ['dashboard-table'] : []),
      ];
    case 'platform':
      return [
        'platform-navigation',
        'platform-header',
        ...(layout ? ['platform-primary-button'] : []),
        'platform-content',
        'platform-activity',
      ];
    case 'mobile':
      return layout
        ? ['mobile-navigation', 'mobile-header', 'mobile-summary', 'mobile-list']
        : ['mobile-header', 'mobile-summary', 'mobile-list', 'mobile-navigation'];
    default:
      return ['navigation', 'heading', 'primary-button', 'content', 'footer'].map(
        (part) => `${template.id}-${part}`,
      );
  }
}

export function getNestedEntranceNote({ template, layout }) {
  if (template.id === 'dashboard' && layout)
    return 'The report shares the metrics/chart entrance; do not animate it a second time inside that group.';
  if (template.id === 'platform' && !layout)
    return 'The primary action shares the introduction entrance; do not animate it a second time.';
  if (template.id === 'mobile')
    return 'The primary action shares the summary entrance; do not animate it a second time.';
  return 'Keep entrances on these outer content regions; do not compound them on nested cards, text, or actions.';
}
