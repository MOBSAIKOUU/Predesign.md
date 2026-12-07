/** Verifies that briefs carry reproducible preset identity and configured motion, including legacy defaults. */
import { describe, expect, it } from 'vitest';
import { createDefaultDesign } from '../design/createDefaultDesign';
import { getStylePreset } from '../design/presets/presetCatalog';
import { createDesignMarkdown } from './createDesignMarkdown';

describe('style preset and motion Markdown export', () => {
  it('identifies the selected family preset alongside its effective font and six colors', () => {
    const document = createDefaultDesign();
    const preset = getStylePreset('dashboard-signal-desk');
    document.presetId = preset.id;
    Object.assign(document.systemStyles, preset.colors, { fontFamily: preset.fontFamily });

    const markdown = createDesignMarkdown(document);

    expect(markdown).toContain('Layout family: Management dashboard (dashboard)');
    expect(markdown).toContain('Style preset: Signal desk (dashboard-signal-desk)');
    expect(markdown).toContain('| Primary Color | #718cf5 |');
    expect(markdown).toContain('| Background Color | #14171f |');
    expect(markdown).toContain('| Surface Color | #202530 |');
    expect(markdown).toContain('| Text Color | #f4f6fb |');
    expect(markdown).toContain('| Muted Color | #b2bccc |');
    expect(markdown).toContain('| Border Color | #414b5e |');
    expect(markdown).toContain('| Font Family | Inter:');
    expect(markdown).not.toContain('Style preset: Default layout');
    expect(markdown).toContain('Material: Minimalism (minimalism)');
    expect(markdown).toContain(
      'Composition: Top navigation above a wide report, followed by metrics.',
    );
  });

  it('identifies custom appearances and exports omitted motion as Off', () => {
    const document = createDefaultDesign();
    delete document.presetId;
    delete document.motion;
    const markdown = createDesignMarkdown(document);
    expect(markdown).toContain('Style preset: Default layout');
    expect(markdown).toContain('| Effect | Off |');
    expect(markdown).toContain('| Entrance duration | 0ms |');
    expect(markdown).toContain('| Entrance stagger | 0ms |');
    expect(markdown).toContain('Show every region immediately');
    expect(markdown).not.toContain('| Intensity |');
    expect(markdown).not.toContain('| Speed |');
    expect(markdown).not.toContain('Precise');
  });

  it.each([
    ['fade', 'Fade', 280, 0, 0],
    ['slide', 'Slide', 320, 0, 8],
    ['stagger', 'Stagger', 280, 70, 0],
  ])(
    'exports the supported %s effect with exact effective tokens',
    (profileId, label, duration, stagger, y) => {
      const document = createDefaultDesign();
      document.motion = { profileId, intensity: 'subtle', speed: 'standard' };
      const markdown = createDesignMarkdown(document);
      expect(markdown).toContain(`| Effect | ${label} |`);
      expect(markdown).toContain(`| Entrance duration | ${duration}ms |`);
      expect(markdown).toContain(`| Entrance stagger | ${stagger}ms |`);
      expect(markdown).toContain('| Easing | cubic-bezier(0.2, 0.8, 0.2, 1) |');
      expect(markdown).toContain(`| Entrance start translation | x: 0px; y: ${y}px |`);
      expect(markdown).toContain('| Entrance start scale | 1 |');
      expect(markdown).toContain(
        'Keep ordinary hover feedback and visible keyboard focus immediate',
      );
      expect(markdown).not.toContain('| Intensity |');
      expect(markdown).not.toContain('| Speed |');
      if (profileId === 'slide') expect(markdown).toContain('Move all regions together');
      else expect(markdown).toContain('Animate opacity only');
      if (profileId === 'stagger') expect(markdown).toContain('document order');
    },
  );

  it('exports old saved motion as the nearest supported effect', () => {
    const document = createDefaultDesign();
    document.motion = { profileId: 'energetic', intensity: 'expressive', speed: 'relaxed' };
    const markdown = createDesignMarkdown(document);
    expect(markdown).toContain('| Effect | Stagger |');
    expect(markdown).toContain('| Entrance duration | 280ms |');
    expect(markdown).toContain('| Entrance stagger | 70ms |');
    expect(markdown).not.toContain('Energetic');
    expect(markdown).not.toContain('expressive');
    expect(markdown).not.toContain('relaxed');
  });

  it('exports finite content motion with static placeholders and accessible fallback rules', () => {
    const document = createDefaultDesign();
    document.motion = { profileId: 'fade', intensity: 'subtle', speed: 'standard' };
    document.selectedGuidancePackIds = ['motion'];
    const markdown = createDesignMarkdown(document);
    expect(markdown).toContain('one-time entrance');
    expect(markdown).toContain('website content regions');
    expect(markdown).toContain('Do not animate decorative frames or window chrome');
    expect(markdown).toContain('Do not independently animate skeleton bars');
    expect(markdown).toContain('visible keyboard focus');
    expect(markdown).toContain('prefers-reduced-motion: reduce');
    expect(markdown).toContain('show content immediately in its final state');
    expect(markdown).toContain('progressive enhancement');
    expect(markdown).toContain(
      'Configured motion settings above take precedence over general motion advice',
    );
    expect(markdown).toContain('static skeleton');
    expect(markdown).not.toContain('previewMotionPaused');
    expect(markdown).not.toContain('previewMotionReplayCount');
  });
});
