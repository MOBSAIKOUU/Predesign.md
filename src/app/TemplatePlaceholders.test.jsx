/** Verifies that optional template copy becomes a skeleton while authored content stays editable and exportable. */
import { act } from 'react';
import { beforeEach, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { designStore } from '../design/useDesignStore';
import { createDefaultDesign } from '../design/createDefaultDesign';
import { createDesignMarkdown } from '../export/createDesignMarkdown';

beforeEach(() => {
  act(() =>
    designStore.setState({
      design: createDefaultDesign('storefront'),
      selectedElementId: null,
      activeEditorTab: 'design',
      notice: '',
    }),
  );
});

it('replaces an empty introduction skeleton with authored text and restores it when cleared', async () => {
  const user = userEvent.setup();
  render(<App />);
  const introduction = screen.getByRole('button', { name: 'Edit Page heading' });
  expect(introduction.querySelector('[data-preview-skeleton]')).not.toBeNull();
  await user.click(introduction);
  const description = screen.getByRole('textbox', { name: 'Description', exact: true });
  await user.type(description, 'A custom introduction');
  expect(introduction).toHaveTextContent('A custom introduction');
  expect(introduction.querySelector('[data-preview-skeleton]')).toBeNull();
  expect(createDesignMarkdown(designStore.getState().design)).toContain('A custom introduction');
  await user.clear(description);
  expect(introduction.querySelector('[data-preview-skeleton]')).not.toBeNull();
});

it('exports generic editable item labels with instructions for static placeholders', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Edit Content cards' }));
  const item = screen.getByRole('textbox', { name: 'Item 1', exact: true });
  expect(item).toHaveValue('Item 1');
  await user.clear(item);
  await user.type(item, 'Custom product');
  expect(screen.getByRole('heading', { name: 'Custom product' })).toBeInTheDocument();
  const markdown = createDesignMarkdown(designStore.getState().design);
  expect(markdown).toContain('Custom product');
  expect(markdown).toContain('static skeleton');
});
