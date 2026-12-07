/** Checks every public-page recipe retains authored content and its editing contract. */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDefaultDesign } from '../../design/createDefaultDesign';
import { resolveDesign } from '../../design/resolveDesign';
import PagePreview from './PagePreview';

const families = ['landing', 'storefront', 'portfolio', 'editorial'];
const navigationByStyle = {
  minimalism: 'top',
  flat: 'top',
  glass: 'floating-top',
  neumorphism: 'inset-top',
  bento: 'left',
  brutalism: 'left',
  editorial: 'top',
  technical: 'top',
  rounded: 'top',
  studio: 'right',
};
const familyNavigation = {
  landing: navigationByStyle,
  storefront: {
    ...navigationByStyle,
    glass: 'left',
    neumorphism: 'left',
    bento: 'top',
    brutalism: 'top',
    rounded: 'left',
  },
  portfolio: {
    ...navigationByStyle,
    minimalism: 'left',
    neumorphism: 'right',
    bento: 'top',
    brutalism: 'top',
    editorial: 'left',
    technical: 'left',
    rounded: 'floating-bottom',
  },
  editorial: {
    ...navigationByStyle,
    minimalism: 'left',
    glass: 'top',
    bento: 'top',
    brutalism: 'top',
    editorial: 'left',
  },
};

function fixture(family, style) {
  const document = createDefaultDesign(family);
  document.elementSettings[`${family}-heading`] = { text: { heading: 'Authored introduction' } };
  document.elementSettings[`${family}-content`] = { text: { item2: 'Authored second item' } };
  return {
    ...resolveDesign(document),
    layout: {
      id: `${family}-${style}`,
      templateId: family,
      designStyleId: style,
      navigation: familyNavigation[family][style],
      composition: `${family}-${style}-composition`,
      description: 'A structural fixture',
      layoutRules: [],
      responsiveRules: [],
    },
  };
}

afterEach(cleanup);

describe.each(families)('%s structural designs', (family) => {
  it.each(Object.keys(navigationByStyle))('%s renders all regions exactly once', (style) => {
    const design = fixture(family, style);
    const { container } = render(<PagePreview design={design} onElementSelect={vi.fn()} />);
    const root = container.querySelector('[data-design-root]');
    expect(root).toHaveAttribute('data-family', family);
    expect(root).toHaveAttribute('data-layout-style', style);
    expect(root).toHaveAttribute('data-navigation', familyNavigation[family][style]);
    expect(root).toHaveAttribute('data-composition', design.layout.composition);
    expect(root.querySelectorAll('[data-design-navigation]')).toHaveLength(1);
    expect(root.querySelectorAll('[data-design-main]')).toHaveLength(1);
    expect(
      root.querySelectorAll('[data-design-surface] article, article[data-design-surface]'),
    ).toHaveLength(3);
    expect(root.querySelectorAll('[data-design-action]')).toHaveLength(1);
    for (const element of Object.values(design.elements)) {
      expect(root.querySelectorAll(`[data-element-id="${element.id}"]`)).toHaveLength(1);
    }
    expect(screen.getByRole('heading', { name: 'Authored introduction' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Authored second item' })).toBeInTheDocument();
  });

  it('keeps keyboard selection and primary action selection isolated', () => {
    const select = vi.fn();
    render(
      <PagePreview
        design={fixture(family, 'bento')}
        selectedElementId={`${family}-content`}
        onElementSelect={select}
      />,
    );
    fireEvent.keyDown(screen.getByRole('button', { name: 'Edit Primary button' }), {
      key: 'Enter',
    });
    expect(select).toHaveBeenLastCalledWith(`${family}-primary-button`);
    fireEvent.click(screen.getByRole('heading', { name: 'Authored second item' }));
    expect(select).toHaveBeenLastCalledWith(`${family}-content`);
    expect(screen.getByRole('button', { name: 'Edit Content cards' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('keeps the original renderer when no structural recipe is selected', () => {
    const design = resolveDesign(createDefaultDesign(family));
    const { container } = render(
      <PagePreview design={{ ...design, layout: null }} onElementSelect={vi.fn()} />,
    );
    expect(container.querySelector('[data-design-root]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Edit Site navigation' })).toBeInTheDocument();
  });
});
