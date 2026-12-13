/** Checks the portable brief against changes to presentation, preview, motion, and saved input. */
import { expect, it } from 'vitest';
import { colorPalettes } from '../design/colorPalettes';
import { fontOptions } from '../design/fontOptions';
import { styleIds } from '../design/styleDirections';
import { createStyleDocument } from '../design/styleDocument';
import { createDesignMarkdown } from './createDesignMarkdown';

it('writes configured style values and matching layout guidance', () => {
  const document = createStyleDocument('bento');
  Object.assign(document.systemStyles, {
    primaryColor: '#123456',
    density: 'compact',
    shadow: 'none',
    fontFamily: 'merriweather',
    cornerRadius: 23,
  });
  const markdown = createDesignMarkdown(document);
  expect(markdown).toContain('# Bento UI style brief');
  expect(markdown).toContain('| Accent | #123456 |');
  expect(markdown).toContain('| Text on accent | #ffffff |');
  expect(markdown).toContain('Merriweather');
  expect(markdown).toContain('Use 12px between related groups');
  expect(markdown).toContain('23px surface radius, a 10px control radius');
  expect(markdown).toContain('Draw dividers and horizontal rules with square ends.');
  expect(markdown).toContain('Surface shadow: `none`.');
  expect(markdown).toContain('mixed-span grid');
});

it('keeps authored title text and preview geometry out of the brief', () => {
  const before = createStyleDocument('editorial');
  const after = {
    ...before,
    preview: { layoutId: 'mobile', title: '# Literal preview title <script>' },
  };
  const markdown = createDesignMarkdown(after);
  expect(markdown).toBe(createDesignMarkdown(before));
  expect(markdown).not.toMatch(/<script>|literal preview title|mobile app|guidance packs/i);
});

it('describes selected motion and accounts for reduced motion', () => {
  const document = createStyleDocument();
  expect(createDesignMarkdown(document)).toContain('Show content immediately.');
  document.motion = { profileId: 'slide', intensity: 'subtle', speed: 'standard' };
  const markdown = createDesignMarkdown(document);
  expect(markdown).toContain('320ms');
  expect(markdown).toContain('8px below the resting position');
  expect(markdown).toContain('reduced motion');
});

it('rejects an invalid saved appearance before exporting', () => {
  const document = createStyleDocument();
  document.systemStyles.primaryColor = 'invalid';
  expect(() => createDesignMarkdown(document)).toThrow();
});
const signatures = {
  minimalism: [
    'one left-aligned reading column',
    'Leave supporting rows unboxed',
    'share a starting edge',
  ],
  editorial: ['lead headline', 'Keep captions close', 'Rules and type scale'],
  utilitarian: ['stable columns', 'tabular figures', 'row context'],
  brutalism: ['dominant outlined block', 'outline weight', 'Outlines stay visible'],
  bento: ['mixed-span grid', 'largest tile', 'Tile size reflects priority'],
};

it.each(styleIds)('gives %s a distinct hierarchy, component rule and visual check', (id) => {
  const md = createDesignMarkdown(createStyleDocument(id));
  for (const [other, phrases] of Object.entries(signatures)) {
    for (const phrase of phrases) expect(md.includes(phrase)).toBe(other === id);
  }
  expect(md.indexOf('## Visual direction')).toBeLessThan(md.indexOf('## Typography'));
  expect(md).toContain('Scope overrides to the requested UI');
  expect(md).toContain('take precedence over style defaults');
  expect(md).toContain('Preserve navigation');
  expect(md).toContain('what you verified');
});

it('respects dark colors, custom typography and disabled shadows across styles', () => {
  const graphite = colorPalettes.find((p) => p.id === 'graphite');
  for (const id of styleIds) {
    const doc = createStyleDocument(id);
    Object.assign(doc.systemStyles, graphite.colors, {
      fontFamily: 'merriweather',
      shadow: 'none',
    });
    const md = createDesignMarkdown(doc);
    expect(md).toContain('**Merriweather**');
    expect(md).toContain('| Background | #252321 |');
    expect(md).toContain('Surface shadow: `none`');
    expect(md).not.toMatch(
      /pale surfaces|sans-serif headings|dark outlines|unblurred offset|Contrast exception/,
    );
  }
});

it('flags only affected text pairs without silently replacing the chosen tokens', () => {
  const doc = createStyleDocument();
  Object.assign(doc.systemStyles, {
    textColor: '#000000',
    mutedColor: '#909090',
    surfaceColor: '#ffffff',
    backgroundColor: '#222222',
  });
  const md = createDesignMarkdown(doc);
  expect(md).toContain('Text on Background, Secondary text on Surface');
  expect(md).toContain('| Secondary text | #909090 |');
  expect(md).not.toContain('Secondary text on Background');
});

it('carries every font and palette into the output, independent of preview layout', () => {
  for (const id of styleIds) {
    const doc = createStyleDocument(id);
    for (const [key, font] of Object.entries(fontOptions)) {
      doc.systemStyles.fontFamily = key;
      expect(createDesignMarkdown(doc)).toContain(font.family);
    }
    for (const palette of colorPalettes) {
      Object.assign(doc.systemStyles, palette.colors);
      const md = createDesignMarkdown(doc);
      for (const color of Object.values(palette.colors)) expect(md).toContain(color);
      expect(
        createDesignMarkdown({ ...doc, preview: { layoutId: 'mobile', title: 'Private title' } }),
      ).toBe(md);
    }
  }
});

it('exports the selected entrance and no other timing recipe', () => {
  const doc = createStyleDocument('brutalism');
  doc.motion = { profileId: 'stagger', intensity: 'subtle', speed: 'standard' };
  const md = createDesignMarkdown(doc);
  expect(md).toContain('opacity from 0 to 1 over 280ms');
  expect(md).toContain('70ms in reading order');
  expect(md).not.toContain('320ms');
  expect(md).toContain('4px 4px 0 #292620');
});
