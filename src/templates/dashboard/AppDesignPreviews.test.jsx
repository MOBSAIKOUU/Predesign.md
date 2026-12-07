/** Exercises structural rendering independently from the preset catalog under construction. */
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { resolveDesign } from '../../design/resolveDesign';
import { createDefaultDesign } from '../../design/createDefaultDesign';
import DashboardPreview from './DashboardPreview';
import PlatformPreview from '../platform/PlatformPreview';
import MobilePreview from '../mobile/MobilePreview';

const styles = [
  'minimalism',
  'flat',
  'glass',
  'neumorphism',
  'bento',
  'brutalism',
  'editorial',
  'technical',
  'rounded',
  'studio',
];
const families = [
  [
    'dashboard',
    DashboardPreview,
    [
      'top',
      'left',
      'floating-top',
      'right',
      'icon-left',
      'left',
      'left',
      'top',
      'floating-left',
      'bottom',
    ],
  ],
  [
    'platform',
    PlatformPreview,
    ['top', 'top', 'floating-left', 'inset-top', 'top', 'bottom', 'left', 'left', 'top', 'right'],
  ],
  [
    'mobile',
    MobilePreview,
    [
      'top',
      'bottom',
      'floating-bottom',
      'inset-top',
      'top',
      'top',
      'top',
      'top',
      'floating-bottom',
      'bottom',
    ],
  ],
];

describe.each(families)('%s structural previews', (family, Preview, navigation) => {
  it.each(styles)(
    'renders %s with every editable region once and selectable authored content',
    (style) => {
      const document = createDefaultDesign(family);
      const resolved = resolveDesign(document);
      const authoredFields = [];
      for (const element of Object.values(resolved.elements)) {
        for (const key of Object.keys(element.text)) {
          const value = `${element.id}: ${key}`;
          element.text[key] = value;
          authoredFields.push(value);
        }
      }
      const heading = resolved.template.elements.find((element) => element.kind === 'heading');
      resolved.elements[heading.id].text.heading = 'Authored heading';
      const layout = {
        id: `${family}-${style}`,
        templateId: family,
        designStyleId: style,
        navigation: navigation[styles.indexOf(style)],
        composition: `${style} composition`,
        layoutRules: [],
        responsiveRules: [],
      };
      const select = vi.fn();
      const { container, getByText } = render(
        <Preview
          design={{ ...resolved, layout }}
          selectedElementId={null}
          onElementSelect={select}
        />,
      );
      const root = container.querySelector('[data-design-root]');
      expect(root).toHaveAttribute('data-family', family);
      expect(root).toHaveAttribute('data-layout-style', style);
      expect(root).toHaveAttribute('data-navigation', layout.navigation);
      expect(root).toHaveAttribute('data-composition', layout.composition);
      expect(root.querySelectorAll('[data-design-navigation]')).toHaveLength(1);
      expect(root.querySelectorAll('[data-design-main]')).toHaveLength(1);
      expect(root.querySelectorAll('[data-design-action]')).toHaveLength(1);
      expect(root.querySelectorAll('[data-design-surface]').length).toBeGreaterThan(1);
      for (const value of authoredFields.filter((field) => field !== `${heading.id}: heading`)) {
        expect(root).toHaveTextContent(value);
      }
      for (const element of resolved.template.elements) {
        expect(root.querySelectorAll(`[data-element-id="${element.id}"]`)).toHaveLength(1);
      }
      fireEvent.click(getByText('Authored heading'));
      expect(select).toHaveBeenLastCalledWith(heading.id);
      const button = root.querySelector(`[data-element-id="${family}-primary-button"]`);
      fireEvent.keyDown(button, { key: 'Enter' });
      expect(select).toHaveBeenLastCalledWith(`${family}-primary-button`);
      if (family === 'dashboard') {
        fireEvent.click(root.querySelector('[data-element-id="dashboard-table"]'));
        expect(select).toHaveBeenLastCalledWith('dashboard-table');
      }
    },
  );

  it('keeps the original renderer for unselected custom designs', () => {
    const design = resolveDesign(createDefaultDesign(family));
    const { container } = render(
      <Preview design={{ ...design, layout: null }} onElementSelect={() => {}} />,
    );
    expect(container.querySelector('[data-design-root]')).toBeNull();
    expect(container.querySelectorAll('[data-element-id]')).toHaveLength(
      design.template.elements.length,
    );
  });
});
