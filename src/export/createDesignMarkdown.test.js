/** Checks the portable brief against changes to presentation, preview, motion, and saved input. */
import { expect, it } from 'vitest';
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
