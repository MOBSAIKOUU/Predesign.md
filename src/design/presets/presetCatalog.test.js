/** Protects the seven family catalogs from missing choices, invalid references, and unreadable palettes. */
import legacyCatalog from '../legacyCatalog.json';
import { templateCatalog } from '../../templates/templateCatalog';
import { describe, expect, it } from 'vitest';
import { fontOptions } from '../fontOptions';
import { colorPalettes } from '../colorPalettes';
import { styleDirections } from '../styleDirections';
import { getContrastingText } from '../../preview/previewTheme';
import { getPresetsForTemplate, getStylePreset, stylePresets } from './presetCatalog';

const templateIds = [
  'dashboard',
  'platform',
  'mobile',
  'landing',
  'storefront',
  'portfolio',
  'editorial',
];
const designStyleIds = [
  'minimalism',
  'flat',
  'glass',
  'neumorphism',
  'bento',
  'brutalism',
  'editorial',
  'technical',
  'rounded',
  'studio',
];
const colorKeys = [
  'primaryColor',
  'backgroundColor',
  'surfaceColor',
  'textColor',
  'mutedColor',
  'borderColor',
];

function luminance(hexColor) {
  const channels = hexColor
    .slice(1)
    .match(/.{2}/g)
    .map((channel) => {
      const value = Number.parseInt(channel, 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrast(firstColor, secondColor) {
  const values = [luminance(firstColor), luminance(secondColor)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe('current workspace colors', () => {
  it('offers all 24 palettes with readable accent links on page and card surfaces', () => {
    expect(new Set(colorPalettes.map(({ id }) => id)).size).toBe(24);
    for (const { name, colors } of colorPalettes) {
      for (const background of [colors.backgroundColor, colors.surfaceColor]) {
        expect(contrast(colors.primaryColor, background), name).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it.each([
    ...colorPalettes.map(({ name, colors }) => [name, colors]),
    ...Object.values(styleDirections).map(({ label, colors }) => [label, colors]),
  ])('keeps text readable in %s', (_, colors) => {
    const { primaryColor, textColor, mutedColor, backgroundColor, surfaceColor } = colors;
    for (const background of [backgroundColor, surfaceColor]) {
      expect(contrast(textColor, background)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(mutedColor, background)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(getContrastingText(primaryColor), primaryColor)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('style preset catalog', () => {
  it('offers 70 uniquely addressable choices across the seven supported families', () => {
    expect(stylePresets).toHaveLength(70);
    expect(new Set(stylePresets.map((preset) => preset.id)).size).toBe(70);
    expect(new Set(stylePresets.map((preset) => preset.templateId))).toEqual(new Set(templateIds));
    for (const preset of stylePresets) expect(getStylePreset(preset.id)).toBe(preset);
  });

  it.each(templateIds)('offers ten distinct structural choices for %s', (templateId) => {
    const presets = getPresetsForTemplate(templateId);
    expect(presets).toHaveLength(10);
    expect(presets.every((preset) => preset.templateId === templateId)).toBe(true);
    expect(new Set(presets.map((preset) => preset.name)).size).toBe(10);
    expect(
      new Set(presets.map((preset) => JSON.stringify([preset.colors, preset.fontFamily]))).size,
    ).toBe(10);
    expect(new Set(presets.map((preset) => preset.designStyleId))).toEqual(new Set(designStyleIds));
  });

  it('supplies complete named colors, supported typefaces, and readable descriptions', () => {
    for (const preset of stylePresets) {
      expect(preset.id).toMatch(new RegExp(`^${preset.templateId}-[a-z0-9-]+$`));
      expect(preset.name.trim().length).toBeGreaterThan(3);
      expect(preset.description.trim().length).toBeGreaterThan(20);
      expect(Object.keys(preset.colors).sort()).toEqual([...colorKeys].sort());
      for (const color of Object.values(preset.colors)) expect(color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(fontOptions[preset.fontFamily]).toBeDefined();
    }
  });

  it('keeps body, secondary, and filled button text readable', () => {
    for (const preset of stylePresets) {
      const { colors } = preset;
      for (const background of [colors.backgroundColor, colors.surfaceColor]) {
        expect(
          contrast(colors.textColor, background),
          `${preset.id} body text`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrast(colors.mutedColor, background),
          `${preset.id} secondary text`,
        ).toBeGreaterThanOrEqual(4.5);
      }
      expect(
        contrast(getContrastingText(colors.primaryColor), colors.primaryColor),
        `${preset.id} button label`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps accent links and navigation readable on both page and card surfaces', () => {
    for (const preset of stylePresets) {
      for (const colorKey of ['backgroundColor', 'surfaceColor']) {
        expect
          .soft(
            contrast(preset.colors.primaryColor, preset.colors[colorKey]),
            `${preset.id} accent on ${colorKey}`,
          )
          .toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('returns empty family results and null preset results for unknown identities', () => {
    expect(getPresetsForTemplate('unknown-family')).toEqual([]);
    expect(getStylePreset('unknown-preset')).toBeNull();
    expect(getStylePreset(null)).toBeNull();
  });
});
it('keeps every v1 preset and editable field available to saved designs', () => {
  expect(legacyCatalog).toEqual(
    templateCatalog.map(({ id, elements }) => ({
      id,
      presets: Object.fromEntries(
        getPresetsForTemplate(id).map((preset) => [preset.id, preset.designStyleId]),
      ),
      elements: elements.map(({ id, supportedVariants, defaultText }) => ({
        id,
        supportedVariants,
        fields: Object.keys(defaultText),
      })),
    })),
  );
});
