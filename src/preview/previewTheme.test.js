/** Checks foreground choices for accent colors where the original dark-gray/white choice could make small button labels hard to read. */
import { describe, expect, it } from 'vitest';
import { getContrastingText } from './previewTheme';

describe('accent foreground contrast', () => {
  it.each(['#0284c7', '#c05b32', '#777777'])(
    'uses black when neither dark gray nor white is readable on %s',
    (accent) => {
      expect(getContrastingText(accent)).toBe('#000000');
    },
  );
});
