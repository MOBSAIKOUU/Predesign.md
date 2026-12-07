/** Plays finite entrance effects on editable roots without touching frame size, zoom, or DOM identity. */
import { useEffect, useRef } from 'react';
import { resolveMotion } from '../motion/motionProfiles';
import useReducedMotion from '../motion/useReducedMotion';

function getEditableRoots(container) {
  return [...container.querySelectorAll('[data-preview-element]')].filter((element) => {
    const editableAncestor = element.parentElement?.closest('[data-preview-element]');
    return !editableAncestor || !container.contains(editableAncestor);
  });
}

export default function usePreviewMotion({
  containerRef,
  motion,
  templateId,
  replayCount,
  paused,
}) {
  const reducedMotion = useReducedMotion();
  const animationsRef = useRef([]);
  const pausedRef = useRef(paused);
  const { profileId, intensity, speed } = motion;

  // Playback controls must not restart an entrance; this effect also runs before newly created effects.
  useEffect(() => {
    pausedRef.current = paused;
    animationsRef.current.forEach((animation) => {
      if (paused && animation.playState === 'running') animation.pause();
      else if (!paused && animation.playState === 'paused') animation.play();
    });
  }, [paused]);

  useEffect(() => {
    const container = containerRef.current;
    const tokens = resolveMotion({ profileId, intensity, speed });
    if (!container || !tokens.enabled || reducedMotion) return undefined;

    const keyframes =
      tokens.profileId === 'slide'
        ? [
            { opacity: 0, transform: `translateY(${tokens.translateY}px)` },
            { opacity: 1, transform: 'translateY(0px)' },
          ]
        : [{ opacity: 0 }, { opacity: 1 }];

    const regionAnimations = new Map();
    const animations = getEditableRoots(container)
      .filter((element) => typeof element.animate === 'function')
      .filter((element) => !element.contains(container.ownerDocument.activeElement))
      .map((element, index) => {
        const animation = element.animate(keyframes, {
          duration: tokens.duration,
          delay: index * tokens.stagger,
          easing: tokens.easing,
          iterations: 1,
          // Hold the start only during stagger delay; release every transform after completion.
          fill: 'backwards',
        });
        if (pausedRef.current) animation.pause();
        regionAnimations.set(element, animation);
        return animation;
      });
    animationsRef.current = animations;

    // Keyboard focus must remain visible even while a delayed entrance is paused.
    function revealFocusedRegion(event) {
      for (const [element, animation] of regionAnimations) {
        if (!element.contains(event.target)) continue;
        animation.cancel();
        regionAnimations.delete(element);
        animationsRef.current = animationsRef.current.filter((entry) => entry !== animation);
      }
    }
    container.addEventListener('focusin', revealFocusedRegion);
    return () => {
      container.removeEventListener('focusin', revealFocusedRegion);
      animations.forEach((animation) => animation.cancel());
      animationsRef.current = [];
    };
  }, [containerRef, profileId, intensity, speed, templateId, replayCount, reducedMotion]);

  return { reducedMotion };
}
