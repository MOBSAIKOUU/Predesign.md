import { describe, expect, it } from 'vitest';
import { defaultMotion, motionProfiles, normalizeMotion, resolveMotion } from './motionProfiles';

describe('motion resolution', () => {
  it('keeps new and omitted motion still by default', () => {
    expect(defaultMotion).toEqual({ profileId: 'fade', intensity: 'off', speed: 'standard' });
    expect(resolveMotion()).toMatchObject({
      enabled: false,
      duration: 0,
      stagger: 0,
      translateX: 0,
      translateY: 0,
      scale: 1,
      hoverTranslateY: 0,
      hoverScale: 1,
      hoverDuration: 0,
    });
  });

  it.each([
    ['fade', 900, 0, 0],
    ['slide', 950, 0, 16],
    ['stagger', 800, 200, 0],
  ])(
    'resolves %s to a distinct finite entrance without hover transforms',
    (profileId, duration, stagger, translateY) => {
      expect(Object.keys(motionProfiles)).toEqual(['fade', 'slide', 'stagger']);
      expect(resolveMotion({ profileId, intensity: 'subtle', speed: 'standard' })).toMatchObject({
        profileId,
        intensity: 'subtle',
        speed: 'standard',
        enabled: true,
        duration,
        stagger,
        translateX: 0,
        translateY,
        scale: 1,
        hoverTranslateY: 0,
        hoverScale: 1,
        hoverDuration: 0,
      });
    },
  );

  it.each([
    ['precise', 'slide'],
    ['snappy', 'slide'],
    ['lateral', 'slide'],
    ['cascade', 'stagger'],
    ['energetic', 'stagger'],
    ['gentle', 'fade'],
    ['editorial', 'fade'],
    ['cinematic', 'fade'],
    ['measured', 'fade'],
    ['focus', 'fade'],
  ])('migrates legacy %s to %s at bounded standard timing', (legacy, profileId) => {
    for (const intensity of ['off', 'subtle', 'expressive']) {
      for (const speed of ['quick', 'standard', 'relaxed']) {
        const raw = { profileId: legacy, intensity, speed };
        const expected = {
          profileId: intensity === 'off' ? 'fade' : profileId,
          intensity: intensity === 'off' ? 'off' : 'subtle',
          speed: 'standard',
        };
        expect(normalizeMotion(raw)).toEqual(expected);
        expect(resolveMotion(raw)).toMatchObject(expected);
        expect(raw).toEqual({ profileId: legacy, intensity, speed });
      }
    }
  });

  it.each([
    null,
    undefined,
    [],
    'fade',
    { profileId: 'unknown', intensity: 'subtle', speed: 'standard' },
    { profileId: 'precise', intensity: 'invalid', speed: 'quick' },
    { profileId: 'precise', intensity: 'subtle', speed: 'invalid' },
    { profileId: 'precise', intensity: 'subtle' },
    { profileId: 'precise', intensity: 'subtle', speed: 'quick', extra: true },
  ])('leaves unsupported motion unchanged for strict schema validation: %j', (raw) => {
    expect(normalizeMotion(raw)).toBe(raw);
  });

  it('fails closed for unsupported motion without mutating recipes', () => {
    const before = structuredClone(motionProfiles);
    expect(
      resolveMotion({ profileId: 'missing', intensity: 'subtle', speed: 'standard' }),
    ).toMatchObject({
      profileId: 'fade',
      intensity: 'off',
      speed: 'standard',
      enabled: false,
    });
    expect(motionProfiles).toEqual(before);
  });
});
