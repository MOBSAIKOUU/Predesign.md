/** Exercises style selection, title-only editing, and portable Markdown through the workspace. */
import { act } from 'react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { designStore } from '../design/useDesignStore';
import { createDesignMarkdown } from '../export/createDesignMarkdown';
import { createStyleDocument } from '../design/styleDocument';

beforeEach(() => act(() => designStore.setState({ design: createStyleDocument(), notice: '' })));
afterEach(() => act(() => designStore.getState().flushSave()));

it('keeps five global styles available when switching the preview context', async () => {
  const user = userEvent.setup();
  render(<App />);
  const picker = screen.getByRole('group', { name: 'UI style' });
  expect(within(picker).getAllByRole('radio')).toHaveLength(5);
  await user.click(within(picker).getByRole('radio', { name: 'Editorial' }));
  const markdown = createDesignMarkdown(designStore.getState().design);
  await user.selectOptions(screen.getByRole('combobox', { name: 'Preview layout' }), 'mobile');
  expect(within(picker).getByRole('radio', { name: 'Editorial' })).toBeChecked();
  expect(screen.getByLabelText('iOS preview frame')).toBeInTheDocument();
  expect(createDesignMarkdown(designStore.getState().design)).toBe(markdown);
});

it('reflects the title locally and exports only the style', async () => {
  const user = userEvent.setup();
  render(<App />);
  const title = screen.getByRole('textbox', { name: 'Preview title' });
  const preview = screen.getByRole('region', { name: 'Website preview' });
  const originalMarkdown = createDesignMarkdown(designStore.getState().design);
  await user.clear(title);
  await user.type(title, 'A title unique to this preview');
  expect(within(preview).getByRole('heading', { level: 2 })).toHaveTextContent(
    'A title unique to this preview',
  );
  expect(within(preview).queryByRole('textbox')).not.toBeInTheDocument();
  expect(within(preview).queryByRole('button', { name: /edit/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('tab', { name: /guidance/i })).not.toBeInTheDocument();
  expect(createDesignMarkdown(designStore.getState().design)).toBe(originalMarkdown);
});
