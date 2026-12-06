/** Checks that exported briefs preserve real edits, fixed structure, selected guidance, and literal user text. */
import { describe, expect, it } from 'vitest';
import { createDefaultDesign } from '../design/createDefaultDesign';
import { createDesignMarkdown } from './createDesignMarkdown';

describe('design Markdown export', () => {
  it('exports effective colors and edited content from the configured page', () => {
    const document = createDefaultDesign();
    document.systemStyles.primaryColor = '#9c6cff';
    document.elementSettings['dashboard-title'] = { text: { heading: 'Inventory overview' } };
    const markdown = createDesignMarkdown(document);
    expect(markdown).toContain('#9c6cff');
    expect(markdown).toContain('Inventory overview');
    expect(markdown).toContain('Workspace sidebar');
    expect(markdown).toContain('Recent projects');
    expect(markdown).not.toContain('--app-background');
  });

  it('includes selected guidance once in a stable order', () => {
    const document = createDefaultDesign();
    document.selectedGuidancePackIds = ['motion', 'typography'];
    const markdown = createDesignMarkdown(document);
    expect(markdown.match(/### Typography & design tokens/g)).toHaveLength(1);
    expect(markdown.indexOf('### Typography & design tokens')).toBeLessThan(
      markdown.indexOf('### Interaction & motion'),
    );
    expect(markdown).not.toContain('### UI design review');
  });

  it('credits the selected Unslop adaptation with author, license, source revision, and changes', () => {
    const document = createDefaultDesign();
    document.selectedGuidancePackIds = ['avoid-generic'];
    const markdown = createDesignMarkdown(document);
    expect(markdown).toContain('Damir Sokolovsky');
    expect(markdown).toContain('https://github.com/heydamir/unslop');
    expect(markdown).toContain('https://creativecommons.org/licenses/by/4.0/');
    expect(markdown).toContain('8091f22aaf303843caf45528541f746b4767e3de');
    expect(markdown).toContain('Changes:');
    expect(markdown).not.toContain('Copyright (c) 2026 VoltAgent');
  });

  it('embeds the MIT notice for selected Awesome DESIGN.md guidance and omits unselected sources', () => {
    const document = createDefaultDesign();
    document.selectedGuidancePackIds = ['design-system'];
    const markdown = createDesignMarkdown(document);
    expect(markdown).toContain('https://github.com/voltagent/awesome-design-md');
    expect(markdown).toContain('Copyright (c) 2026 VoltAgent');
    expect(markdown).toContain('Permission is hereby granted');
    expect(markdown).toContain('dd50aa80080529ed23ef8e5a908e3fbd298ce625');
    expect(markdown).not.toContain('Damir Sokolovsky');
    expect(createDesignMarkdown(createDefaultDesign())).not.toContain(
      '## Guidance sources and licenses',
    );
  });

  it('attributes the MIT documentation pack to the pinned repository overview', () => {
    const document = createDefaultDesign();
    document.selectedGuidancePackIds = ['design-system'];
    expect(createDesignMarkdown(document)).toContain(
      '[Awesome DESIGN.md](https://github.com/voltagent/awesome-design-md/blob/dd50aa80080529ed23ef8e5a908e3fbd298ce625/README.md)',
    );
  });

  it('produces identical text for unchanged inputs', () => {
    const document = createDefaultDesign();
    expect(createDesignMarkdown(document)).toBe(createDesignMarkdown(structuredClone(document)));
  });

  it('includes layout proportions and illustrative records needed to reproduce the preview', () => {
    const markdown = createDesignMarkdown(createDefaultDesign());
    expect(markdown).toContain('175px');
    expect(markdown).toContain('Item 1');
    expect(markdown).toContain('"value": "0"');
    expect(markdown).toContain('static skeleton');
    expect(markdown).toContain('14px card padding');
  });

  it('keeps Markdown syntax, HTML-like text, and newlines inside literal content values', () => {
    const document = createDefaultDesign();
    document.elementSettings['dashboard-title'] = {
      text: { heading: '# Heading\n```\n[link](bad) <script> & | text' },
    };
    const markdown = createDesignMarkdown(document);
    expect(markdown).not.toContain('\n# Heading');
    expect(markdown).not.toContain('```');
    expect(markdown).not.toContain('<script>');
    expect(markdown).toContain('&#35; Heading');
    expect(markdown).toContain('&lt;script&gt;');
    expect(markdown).toContain('&#10;');
  });

  it('separates operating-system framing from website components', () => {
    const markdown = createDesignMarkdown(createDefaultDesign('mobile'));
    expect(markdown).toContain('iOS-style mobile device');
    expect(markdown).toContain('Do not implement the decorative device frame');
    expect(markdown).toContain('Bottom navigation');
    expect(markdown).toContain('safe areas');
  });

  it('rejects an invalid design rather than exporting an incomplete brief', () => {
    const document = createDefaultDesign();
    document.templateId = 'unknown';
    expect(() => createDesignMarkdown(document)).toThrow();
  });

  it('explains the selected visual variant instead of exporting an unexplained internal name', () => {
    const document = createDefaultDesign();
    document.elementSettings['dashboard-sidebar'] = { variant: 'compact' };
    expect(createDesignMarkdown(document)).toContain('9px horizontal sidebar padding');
  });
});
