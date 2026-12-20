import { useState } from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import MotionControls from '../editor/MotionControls';

let mediaQuery;

function Controls({ initialMotion = { profileId: 'fade', intensity: 'off', speed: 'standard' } }) {
  const [motion, setMotion] = useState(initialMotion);
  const [paused, setPaused] = useState(false);
  const [replays, setReplays] = useState(0);
  return (
    <>
      <p>{replays} replays</p>
      <MotionControls
        motion={motion}
        paused={paused}
        onMotionChange={(key, value) =>
          setMotion((current) =>
            key === 'profileId'
              ? { profileId: value, intensity: 'subtle', speed: 'standard' }
              : { ...current, [key]: value },
          )
        }
        onReplay={() => setReplays((count) => count + 1)}
        onTogglePaused={() => setPaused((current) => !current)}
      />
    </>
  );
}

beforeEach(() => {
  mediaQuery = new EventTarget();
  mediaQuery.matches = false;
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => mediaQuery),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('offers one effect control and only shows playback while enabled', async () => {
  const user = userEvent.setup();
  render(<Controls />);
  const effect = screen.getByRole('combobox', { name: 'Motion effect' });
  expect(screen.getAllByRole('combobox')).toHaveLength(1);
  expect(screen.queryByRole('radio')).not.toBeInTheDocument();
  expect([...effect.options].map(({ text }) => text)).toEqual(['Off', 'Fade', 'Slide', 'Stagger']);
  expect(effect).toHaveValue('off');
  expect(screen.queryByRole('button', { name: /Replay/ })).not.toBeInTheDocument();
  await user.selectOptions(effect, 'slide');
  expect(effect).toHaveValue('slide');
  await user.click(screen.getByRole('button', { name: 'Replay preview motion' }));
  expect(screen.getByText('1 replays')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Pause preview motion' }));
  expect(screen.getByRole('button', { name: 'Resume preview motion' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await user.selectOptions(effect, 'off');
  expect(effect).toHaveValue('off');
  expect(screen.queryByRole('button', { name: /preview motion/ })).not.toBeInTheDocument();
});

it('disables enabled playback and reports live reduced-motion preferences', () => {
  render(
    <Controls initialMotion={{ profileId: 'stagger', intensity: 'subtle', speed: 'standard' }} />,
  );
  const replay = screen.getByRole('button', { name: 'Replay preview motion' });
  expect(replay).toBeEnabled();
  act(() => {
    mediaQuery.matches = true;
    mediaQuery.dispatchEvent(new Event('change'));
  });
  expect(replay).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Pause preview motion' })).toBeDisabled();
  expect(screen.getByRole('status')).toHaveTextContent('Reduced motion is enabled on your device.');
  expect(screen.getByRole('combobox', { name: 'Motion effect' })).toHaveValue('stagger');
});
