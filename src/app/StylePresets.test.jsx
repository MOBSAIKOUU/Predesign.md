/** Exercises the family preset browser, manual customization, and separate motion controls through the real editor. */
import { act } from 'react';
import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { designStore } from '../design/useDesignStore';
import { createDefaultDesign } from '../design/createDefaultDesign';
import { getPresetsForTemplate } from '../design/presets/presetCatalog';

beforeEach(() => {
  act(() =>
    designStore.setState({
      design: createDefaultDesign(),
      selectedElementId: null,
      activeEditorTab: 'design',
      notice: '',
      saveStatus: 'empty',
      previewMotionPaused: false,
      previewMotionReplayCount: 0,
    }),
  );
});
afterEach(() => act(() => designStore.getState().flushSave()));

describe('family styles and motion controls', () => {
  it('shows only the current family presets, applies their appearance, and preserves authored text', async () => {
    const user = userEvent.setup();
    render(<App />);
    const trigger = screen.getByRole('button', { name: 'Browse style presets' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    act(() =>
      designStore
        .getState()
        .updateElementSettings('dashboard-title', { text: { heading: 'Keep this heading' } }),
    );
    await user.click(trigger);
    const choices = screen.getByRole('group', { name: 'Style presets' });
    expect(within(choices).getAllByRole('button')).toHaveLength(10);
    const preset = getPresetsForTemplate('dashboard')[0];
    await user.click(within(choices).getByRole('button', { name: `Use ${preset.name} style` }));
    expect(designStore.getState().design.presetId).toBe(preset.id);
    expect(
      screen.getByRole('heading', { name: 'Keep this heading', exact: true }),
    ).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Typeface' }), 'courier');
    expect(trigger).toHaveTextContent(preset.name);
    expect(designStore.getState().design.motion.intensity).toBe('off');
  });

  it('lets motion be changed without changing colors or typeface', async () => {
    const user = userEvent.setup();
    render(<App />);
    const appearance = { ...designStore.getState().design.systemStyles };
    await user.selectOptions(screen.getByRole('combobox', { name: 'Motion effect' }), 'stagger');
    expect(designStore.getState().design.systemStyles).toEqual(appearance);
    await user.click(screen.getByRole('button', { name: 'Pause preview motion' }));
    expect(designStore.getState().previewMotionPaused).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Replay preview motion' }));
    expect(designStore.getState().previewMotionPaused).toBe(false);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Motion effect' }), 'off');
    expect(screen.queryByRole('button', { name: 'Replay preview motion' })).not.toBeInTheDocument();
  });
});
