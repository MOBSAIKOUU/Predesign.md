/** Shared finite entrance recipes used by both the live preview and exported brief. */
const easing = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

export const motionProfiles = {
  fade: {
    label: 'Fade',
    description: 'Content fades in together without moving.',
    duration: 280,
    stagger: 0,
    translateY: 0,
    easing,
  },
  slide: {
    label: 'Slide',
    description: 'Content rises a short distance together.',
    duration: 320,
    stagger: 0,
    translateY: 8,
    easing,
  },
  stagger: {
    label: 'Stagger',
    description: 'Content fades in one region after another without moving.',
    duration: 280,
    stagger: 70,
    translateY: 0,
    easing,
  },
};

export const defaultMotion = { profileId: 'fade', intensity: 'off', speed: 'standard' };

const legacyProfiles = {
  precise: 'slide',
  snappy: 'slide',
  lateral: 'slide',
  cascade: 'stagger',
  energetic: 'stagger',
  gentle: 'fade',
  editorial: 'fade',
  cinematic: 'fade',
  measured: 'fade',
  focus: 'fade',
};

function isKnownMotion(raw) {
  return (
    raw !== null &&
    typeof raw === 'object' &&
    !Array.isArray(raw) &&
    Object.keys(raw).length === 3 &&
    Object.keys(raw).every((key) => ['profileId', 'intensity', 'speed'].includes(key)) &&
    (Object.hasOwn(motionProfiles, raw.profileId) ||
      Object.hasOwn(legacyProfiles, raw.profileId)) &&
    ['off', 'subtle', 'expressive'].includes(raw.intensity) &&
    ['quick', 'standard', 'relaxed'].includes(raw.speed)
  );
}

/** Migrate only recognized saves; leave malformed values intact for strict schema validation. */
export function normalizeMotion(raw) {
  if (!isKnownMotion(raw)) return raw;
  if (raw.intensity === 'off') return { ...defaultMotion };
  return {
    profileId: Object.hasOwn(legacyProfiles, raw.profileId)
      ? legacyProfiles[raw.profileId]
      : raw.profileId,
    intensity: raw.intensity === 'off' ? 'off' : 'subtle',
    speed: 'standard',
  };
}

export function resolveMotion(motion = defaultMotion) {
  const canonical = isKnownMotion(motion) ? normalizeMotion(motion) : defaultMotion;
  const profile = motionProfiles[canonical.profileId];
  const enabled = canonical.intensity !== 'off';
  return {
    ...profile,
    ...canonical,
    enabled,
    duration: enabled ? profile.duration : 0,
    stagger: enabled ? profile.stagger : 0,
    translateX: 0,
    translateY: enabled ? profile.translateY : 0,
    scale: 1,
    hoverTranslateY: 0,
    hoverScale: 1,
    hoverDuration: 0,
  };
}
