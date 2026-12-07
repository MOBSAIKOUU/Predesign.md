import { useRef } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import usePreviewMotion from './usePreviewMotion';

const activeMotion = { profileId: 'slide', intensity: 'subtle', speed: 'standard' };
let mediaQuery;
let animations;

function Preview({
  motion = activeMotion,
  templateId = 'landing',
  replayCount = 0,
  paused = false,
  text = 'Heading',
}) {
  const containerRef = useRef(null);
  const { reducedMotion } = usePreviewMotion({
    containerRef,
    motion,
    templateId,
    replayCount,
    paused,
  });
  return (
    <>
      <output>{reducedMotion ? 'reduced' : 'full'}</output>
      <div data-preview-element="outside">Outside</div>
      <div ref={containerRef}>
        <div data-testid="frame">
          <div data-preview-element="heading">{text}</div>
          <div data-preview-element="section">
            <div data-preview-element="nested">Nested</div>
          </div>
          <div data-testid="skeleton" />
          <div data-preview-element="button" data-preview-kind="button">
            Action
          </div>
        </div>
      </div>
    </>
  );
}

beforeEach(() => {
  animations = [];
  mediaQuery = new EventTarget();
  mediaQuery.matches = false;
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => mediaQuery),
  );
  vi.stubGlobal('Element', Element);
  Element.prototype.animate = vi.fn(function (keyframes, options) {
    const animation = {
      target: this,
      keyframes,
      options,
      playState: 'running',
      pause: vi.fn(function () {
        this.playState = 'paused';
      }),
      play: vi.fn(function () {
        this.playState = 'running';
      }),
      cancel: vi.fn(),
    };
    animations.push(animation);
    return animation;
  });
});

afterEach(() => {
  cleanup();
  delete Element.prototype.animate;
  vi.unstubAllGlobals();
});

describe('preview motion lifecycle', () => {
  it.each([
    ['fade', [0, 0, 0]],
    ['stagger', [0, 70, 140]],
  ])('uses opacity alone for %s with the correct sequence', (profileId, delays) => {
    render(<Preview motion={{ ...activeMotion, profileId }} />);
    expect(animations.map(({ options }) => options.delay)).toEqual(delays);
    for (const animation of animations) {
      expect(animation.keyframes).toEqual([{ opacity: 0 }, { opacity: 1 }]);
    }
  });

  it('animates only editable roots within the container with finite effects and no persistent fill', () => {
    render(<Preview />);
    expect(animations.map(({ target }) => target.dataset.previewElement)).toEqual([
      'heading',
      'section',
      'button',
    ]);
    expect(animations[0].keyframes).toEqual([
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'translateY(0px)' },
    ]);
    expect(animations.map(({ options }) => options.delay)).toEqual([0, 0, 0]);
    expect(animations[0].options).toMatchObject({
      duration: 320,
      iterations: 1,
      fill: 'backwards',
    });
  });

  it('does not replay for text or recreated motion objects but replays explicit requests and template changes', () => {
    const { rerender } = render(<Preview />);
    rerender(<Preview text="Edited" motion={{ ...activeMotion }} />);
    expect(animations).toHaveLength(3);
    expect(screen.getByText('Edited')).toBeInTheDocument();
    rerender(<Preview replayCount={1} />);
    expect(animations).toHaveLength(6);
    expect(animations.slice(0, 3).every(({ cancel }) => cancel.mock.calls.length === 1)).toBe(true);
    rerender(<Preview replayCount={1} templateId="dashboard" />);
    expect(animations).toHaveLength(9);
  });

  it('pauses before the first frame and resumes without recreating effects', () => {
    const { rerender } = render(<Preview paused />);
    expect(animations.every(({ pause }) => pause.mock.calls.length === 1)).toBe(true);
    rerender(<Preview />);
    expect(animations).toHaveLength(3);
    expect(animations.every(({ play }) => play.mock.calls.length === 1)).toBe(true);
    rerender(<Preview paused />);
    expect(animations.every(({ pause }) => pause.mock.calls.length === 2)).toBe(true);
  });

  it('cancels replaced and unmounted effects and never creates effects when off', () => {
    const { rerender, unmount } = render(<Preview />);
    rerender(<Preview motion={{ ...activeMotion, profileId: 'stagger' }} />);
    expect(animations.slice(0, 3).every(({ cancel }) => cancel.mock.calls.length === 1)).toBe(true);
    rerender(<Preview motion={{ ...activeMotion, intensity: 'off' }} />);
    expect(animations).toHaveLength(6);
    expect(animations.slice(3).every(({ cancel }) => cancel.mock.calls.length === 1)).toBe(true);
    rerender(<Preview />);
    unmount();
    expect(animations.slice(6).every(({ cancel }) => cancel.mock.calls.length === 1)).toBe(true);
  });

  it('does not restart completed entrances when playback controls toggle', () => {
    const { rerender } = render(<Preview />);
    animations.forEach((animation) => {
      animation.playState = 'finished';
    });
    rerender(<Preview paused />);
    rerender(<Preview />);
    expect(
      animations.every(
        ({ pause, play }) => pause.mock.calls.length === 0 && play.mock.calls.length === 0,
      ),
    ).toBe(true);
  });

  it('reveals a focused nested region without resuming its paused siblings', () => {
    const { rerender } = render(
      <Preview paused motion={{ ...activeMotion, profileId: 'stagger' }} />,
    );
    fireEvent.focusIn(screen.getByText('Nested'));
    expect(animations[1].cancel).toHaveBeenCalledOnce();
    expect(animations[0].cancel).not.toHaveBeenCalled();
    expect(animations[2].cancel).not.toHaveBeenCalled();
    rerender(<Preview motion={{ ...activeMotion, profileId: 'stagger' }} />);
    expect(animations[1].play).not.toHaveBeenCalled();
  });

  it('suppresses entrance effects for reduced motion and cancels on live preference changes', () => {
    mediaQuery.matches = true;
    const { rerender } = render(<Preview />);
    expect(animations).toHaveLength(0);
    expect(screen.getByText('reduced')).toBeInTheDocument();
    act(() => {
      mediaQuery.matches = false;
      mediaQuery.dispatchEvent(new Event('change'));
    });
    expect(animations).toHaveLength(3);
    act(() => {
      mediaQuery.matches = true;
      mediaQuery.dispatchEvent(new Event('change'));
    });
    expect(animations.every(({ cancel }) => cancel.mock.calls.length === 1)).toBe(true);
    rerender(<Preview replayCount={1} />);
    expect(animations).toHaveLength(3);
  });

  it('remains usable when the browser lacks Web Animations', () => {
    delete Element.prototype.animate;
    expect(() => render(<Preview />)).not.toThrow();
    expect(screen.getByText('Heading')).toBeVisible();
  });
});
