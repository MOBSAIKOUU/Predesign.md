/** Verifies the real editor-to-preview connection, including text editing, nested selection, keyboard access, frames, and guidance. */
import { act } from 'react';
import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { designStore } from '../design/useDesignStore';
import { createDefaultDesign } from '../design/createDefaultDesign';
import { createDesignMarkdown } from '../export/createDesignMarkdown';

beforeEach(() => {
  act(() =>
    designStore.setState({
      design: createDefaultDesign(),
      selectedElementId: null,
      activeEditorTab: 'design',
      notice: '',
      saveStatus: 'empty',
    }),
  );
});

afterEach(() => act(() => designStore.getState().flushSave()));

async function chooseLayout(user, label) {
  await user.click(screen.getByRole('button', { name: 'Choose starting layout' }));
  await user.click(screen.getByRole('radio', { name: label, exact: true }));
}

describe('the design workspace', () => {
  it.each([
    ['Landing page', 'landing', 'Build your next project', 'Product launch'],
    ['Storefront', 'storefront', 'Everyday essentials', 'Summer collection'],
    ['Portfolio', 'portfolio', 'Alex Morgan', 'Sam Rivera'],
    ['Editorial', 'editorial', 'The Journal', 'Weekly notes'],
  ])(
    'reveals and edits the %s layout without leaving all layouts expanded',
    async (label, id, initialHeading, editedHeading) => {
      const user = userEvent.setup();
      render(<App />);
      expect(screen.queryByRole('radio', { name: label, exact: true })).not.toBeInTheDocument();
      await chooseLayout(user, label);
      expect(screen.getByRole('button', { name: 'Choose starting layout' })).toHaveAttribute(
        'aria-expanded',
        'false',
      );
      expect(screen.getByRole('button', { name: 'Choose starting layout' })).toHaveTextContent(
        label,
      );
      expect(
        screen.getByRole('heading', { name: initialHeading, exact: true }),
      ).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Edit Page heading' }));
      await user.clear(screen.getByRole('textbox', { name: 'Heading', exact: true }));
      await user.type(screen.getByRole('textbox', { name: 'Heading', exact: true }), editedHeading);
      expect(screen.getByRole('heading', { name: editedHeading, exact: true })).toBeInTheDocument();
      const markdown = createDesignMarkdown(designStore.getState().design);
      expect(markdown).toContain(editedHeading);
      expect(markdown).toContain(`Template: ${id}, version 1`);
      expect(markdown).toContain('## Layout proportions');
    },
  );

  it('applies a complete palette and recognizes a later custom color', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Browse palettes/ }));
    expect(screen.getByRole('button', { name: 'Use Coral palette' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Palette category' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Use Navy palette' }));
    expect(screen.getByLabelText('Accent hex', { exact: true })).toHaveValue('#1E40AF');
    expect(screen.getByLabelText('Background hex', { exact: true })).toHaveValue('#F1F5F9');
    expect(screen.getByLabelText('Secondary text hex', { exact: true })).toHaveValue('#475569');
    expect(screen.getByRole('button', { name: 'Use Navy palette' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.clear(screen.getByLabelText('Accent hex', { exact: true }));
    await user.type(screen.getByLabelText('Accent hex', { exact: true }), '#123456');
    await user.tab();
    expect(screen.getByRole('button', { name: 'Use Navy palette' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByText('Custom colors')).toBeInTheDocument();
  });

  it('uses an identifiable font name in the preview and Markdown', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Typeface' }), 'montserrat');
    expect(
      screen
        .getByLabelText('macOS preview frame')
        .parentElement.style.getPropertyValue('--preview-font-family'),
    ).toContain('Montserrat');
    expect(createDesignMarkdown(designStore.getState().design)).toContain('Montserrat');
  });
  it('opens the selected heading controls and reflects edited text in the preview', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Edit Page heading' }));
    const headingInput = screen.getByRole('textbox', { name: 'Heading', exact: true });
    await user.clear(headingInput);
    await user.type(headingInput, 'Inventory overview');
    expect(screen.getByRole('heading', { name: 'Inventory overview' })).toBeInTheDocument();
  });

  it('selects an inner mobile button without selecting its summary-card parent', async () => {
    const user = userEvent.setup();
    render(<App />);
    await chooseLayout(user, 'Mobile app');
    const button = screen.getByRole('button', { name: 'Edit Primary button' });
    await user.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Edit Summary card' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByLabelText('iOS preview frame')).toBeInTheDocument();
  });

  it('allows selecting a preview element using the keyboard', async () => {
    const user = userEvent.setup();
    render(<App />);
    const heading = screen.getByRole('button', { name: 'Edit Page heading' });
    heading.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('textbox', { name: 'Heading', exact: true })).toBeInTheDocument();
    expect(heading).toHaveAttribute('aria-pressed', 'true');
  });

  it('allows selecting an additional guidance pack', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: /Guidance/ }));
    const pack = screen.getByRole('checkbox', { name: 'Typography & design tokens' });
    await user.click(pack);
    expect(pack).toHaveAttribute('aria-checked', 'true');
  });

  it('lets a user dismiss a template-change message covering the preview', async () => {
    const user = userEvent.setup();
    render(<App />);
    await chooseLayout(user, 'Mobile app');
    await user.click(screen.getByRole('button', { name: 'Dismiss message' }));
    expect(screen.queryByText(/Template changed\./)).not.toBeInTheDocument();
  });

  it('keeps selected-component controls in section 03 after system controls and focuses them on repeat selection', async () => {
    const user = userEvent.setup();
    render(<App />);
    const previewHeading = screen.getByRole('button', { name: 'Edit Page heading' });
    await user.click(previewHeading);
    const selectedControls = screen.getByRole('region', { name: 'Selected element' });
    const systemControls = screen.getByRole('region', { name: 'Look & feel' });
    expect(
      Boolean(
        systemControls.compareDocumentPosition(selectedControls) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
    expect(within(selectedControls).getByText('03')).toBeInTheDocument();
    expect(selectedControls).toHaveFocus();
    await user.click(screen.getByRole('combobox', { name: 'Typeface' }));
    await user.click(previewHeading);
    expect(selectedControls).toHaveFocus();
    await user.click(screen.getByRole('tab', { name: /Guidance/ }));
    await user.click(previewHeading);
    expect(screen.getByRole('region', { name: 'Selected element' })).toHaveFocus();
  });
});
