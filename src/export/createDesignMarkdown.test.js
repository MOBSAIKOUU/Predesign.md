/** Checks the downloaded brief's scope, type hierarchy, color assignments and layout choices. */
import { expect, it } from 'vitest';
import { colorPalettes } from '../design/colorPalettes';
import { fontOptions } from '../design/fontOptions';
import { styleIds } from '../design/styleDirections';
import { createStyleDocument } from '../design/styleDocument';
import { previewLayouts } from '../preview/previewLayouts';
import { createDesignMarkdown } from './createDesignMarkdown';

function colorRows(markdown) {
  return markdown
    .split('\n')
    .filter((line) => line.startsWith('| ') && line.includes('#'))
    .map((line) =>
      line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim()),
    );
}

it.each(styleIds)('exports structured tokens, visual guidance, and guardrails for %s', (id) => {
  const md = createDesignMarkdown(createStyleDocument(id));
  expect(md.match(/^## .+$/gm)).toEqual([
    '## Design tokens',
    '## Typography',
    '## Color roles',
    '## Shape & elevation',
    '## Layout',
    '## UI/UX principles',
    '## Guardrails',
  ]);
  expect(md).toMatch(/planned.*existing/i);
  expect(md).toContain('**Visual alignment:**');
  expect(md).toContain('**Consistent 8px spacing:**');
  expect(md).toContain('**Easy-to-tap buttons:**');
  expect(md).toContain('**Keep choices simple:**');
  expect(md).toContain('**Group related items:**');
  expect(md).toContain('**Balanced color mix:**');
  expect(md).toContain('**Clear focus & accessibility:**');
  expect(md).not.toContain('**Smooth squircle corners:**');
  expect(md).not.toMatch(/motion effect|replay|pause|animation|1040|326px|undefined|\bNaN/i);
});

it.each(styleIds)('keeps %s independent of preview content and motion effects', (id) => {
  const doc = createStyleDocument(id);
  const original = createDesignMarkdown(doc);
  for (const layoutId of Object.keys(previewLayouts)) {
    doc.preview = { layoutId, title: '# Private title <script>' };
    expect(createDesignMarkdown(doc)).toBe(original);
  }
  doc.motion = { profileId: 'stagger', intensity: 'subtle', speed: 'standard' };
  expect(createDesignMarkdown(doc)).toBe(original);
});

it('exports corner radius, shadow, and optional squircle alongside built-in principles', () => {
  const doc = createStyleDocument('bento');
  Object.assign(doc.systemStyles, {
    cornerRadius: 20,
    shadow: 'elevated',
    principles: ['squircle'],
  });
  const md = createDesignMarkdown(doc);
  expect(md).toContain('--radius-surface: 20px;');
  expect(md).toContain('--corner-shape: squircle;');
  expect(md).toContain('an **elevated** surface shadow');
  expect(md).toContain('## UI/UX principles');
  expect(md).toContain('**Smooth squircle corners:**');
  expect(md).toContain('**Visual alignment:**');
  expect(md).toContain('**Consistent 8px spacing:**');
  expect(md).not.toContain('## Icons');
});

it('includes Tonticons install and usage instructions only when enabled', () => {
  const doc = createStyleDocument('minimalism');
  expect(createDesignMarkdown(doc)).not.toContain('tonticons-react');
  doc.systemStyles.includeTonticons = true;
  const md = createDesignMarkdown(doc);
  expect(md).toContain('## Icons');
  expect(md).toContain('npm install tonticons-react');
  expect(md).toContain("from 'tonticons-react'");
  expect(md).toContain('variant="glass"');
});

it('matches borderless guidance for minimalism and bento while keeping borders for others', () => {
  for (const id of ['minimalism', 'bento']) {
    const md = createDesignMarkdown(createStyleDocument(id));
    expect(md, id).toContain('--border-width: 0px;');
    expect(md, id).toMatch(/Borders are omitted \(`0px`\)/);
    expect(md, id).toMatch(/Keep surfaces and tiles borderless/);
  }
  for (const [id, width] of [
    ['editorial', 1],
    ['utilitarian', 1],
    ['brutalism', 2],
  ]) {
    const md = createDesignMarkdown(createStyleDocument(id));
    expect(md, id).toContain(`--border-width: ${width}px;`);
    expect(md, id).toContain(`Borders use ${width}px solid`);
  }
});

it.each(styleIds)('assigns each chosen typeface to the correct %s text roles', (id) => {
  const doc = createStyleDocument(id);
  for (const [key, font] of Object.entries(fontOptions)) {
    doc.systemStyles.fontFamily = key;
    const body = ['editorial', 'brutalism'].includes(id)
      ? '"Inter Variable", Arial, sans-serif'
      : font.family;
    const md = createDesignMarkdown(doc);
    expect(md.match(/^- Headings.*$/m)?.[0]).toContain(font.family);
    expect(md.match(/^- Body text and controls.*$/m)?.[0]).toContain(body);
  }
});

it('scales edited type for wide and narrow layouts and preserves the heading metrics', () => {
  const doc = createStyleDocument('editorial');
  doc.systemStyles.baseFontSize = 18;
  const md = createDesignMarkdown(doc);
  expect(md).toMatch(/Body text and controls.*18px.*1\.5/);
  expect(md).toMatch(/lead heading.*104px.*66\.56px.*weight 600.*1\.3.*-0\.045em/i);
});

it.each([
  ['poppins', 600],
  ['lato', 700],
])('uses the available heading weight for bundled static %s', (fontFamily, weight) => {
  const doc = createStyleDocument('brutalism');
  doc.systemStyles.fontFamily = fontFamily;
  expect(createDesignMarkdown(doc)).toContain(`weight ${weight}`);
});

it('distinguishes strong editorial rules from secondary dividers', () => {
  const md = createDesignMarkdown(createStyleDocument('editorial'));
  const rows = colorRows(md);
  expect(rows.find(([role]) => role === 'Text')[2]).toMatch(/heading.*rule/i);
  expect(rows.find(([role]) => role === 'Border')[2]).toMatch(/divider/i);
});

it.each(styleIds)('maps all palettes to specific %s uses, including on dark surfaces', (id) => {
  const doc = createStyleDocument(id);
  for (const { colors, name } of colorPalettes) {
    Object.assign(doc.systemStyles, colors);
    const md = createDesignMarkdown(doc);
    const rows = colorRows(md);
    expect(rows, name).toHaveLength(7);
    expect(rows, name).toEqual(
      expect.arrayContaining([
        ['Background', colors.backgroundColor, expect.stringMatching(/page/i)],
        ['Surface', colors.surfaceColor, expect.stringMatching(/media|panel|tile/i)],
        ['Text', colors.textColor, expect.stringMatching(/headings.*body/i)],
        ['Secondary text', colors.mutedColor, expect.stringMatching(/captions|metadata/i)],
        ['Border', colors.borderColor, expect.stringMatching(/divider|rule|borderless/i)],
        ['Accent', colors.primaryColor, expect.stringMatching(/primary action/i)],
        [
          'Text on accent',
          expect.stringMatching(/^#[a-f0-9]{6}$/),
          expect.stringMatching(/labels.*accent/i),
        ],
      ]),
    );
    expect(md, name).toContain('WCAG AA contrast (≥ 4.5:1)');
  }
});

it.each([
  ['#123456', '#ffffff'],
  ['#777777', '#000000'],
  ['#f8e090', '#171717'],
])('pairs a custom %s fill with readable text on accent', (fill, text) => {
  const doc = createStyleDocument();
  doc.systemStyles.primaryColor = fill;
  const rows = colorRows(createDesignMarkdown(doc));
  expect(rows.find(([role]) => role === 'Accent')[1]).toBe(fill);
  expect(rows.find(([role]) => role === 'Text on accent')[1]).toBe(text);
});

it('gives local contrast fixes only for failing pairs and keeps the original palette', () => {
  const doc = createStyleDocument();
  Object.assign(doc.systemStyles, {
    textColor: '#000000',
    mutedColor: '#909090',
    surfaceColor: '#ffffff',
    backgroundColor: '#222222',
  });
  const md = createDesignMarkdown(doc);
  expect(md).toContain('| Secondary text | #909090 |');
  expect(md).toContain('| Text | #000000 |');
  expect(md).toContain('4.5:1');
  expect(md).toMatch(/Text on Background.*#ffffff/);
  expect(md).toMatch(/Secondary text on Surface.*#000000/);
  expect(md).not.toMatch(/Secondary text on Background|Text on Surface/);
});

it.each([
  ['minimalism', /reading column/, /outer margins/, 20, 28],
  ['editorial', /wide column/, /below the passage/, 24, 32],
  ['utilitarian', /stable columns/, /label with its value/, 12, 24],
  ['brutalism', /dominant block/, /stack blocks/i, 20, 28],
  ['bento', /mixed-span grid/, /one column/, 12, 24],
])(
  'explains %s grouping, narrow layouts and compact spacing',
  (id, grouping, narrow, gap, inset) => {
    const doc = createStyleDocument(id);
    doc.systemStyles.density = 'compact';
    const layout = createDesignMarkdown(doc).split('## Layout\n')[1];
    expect(layout).toMatch(grouping);
    expect(layout).toMatch(narrow);
    expect(layout).toContain(`${gap}px between groups`);
    expect(layout).toContain(`${inset}px`);
  },
);

it('rejects an invalid saved appearance before exporting', () => {
  const doc = createStyleDocument();
  doc.systemStyles.primaryColor = 'invalid';
  expect(() => createDesignMarkdown(doc)).toThrow();
});

it('reserves internal padding guidance for styles with inset content', () => {
  const doc = createStyleDocument('bento');
  doc.systemStyles.density = 'compact';
  expect(createDesignMarkdown(doc)).toContain('16px inside tiles');
  expect(createDesignMarkdown(createStyleDocument('editorial'))).not.toContain('px inside');
});
