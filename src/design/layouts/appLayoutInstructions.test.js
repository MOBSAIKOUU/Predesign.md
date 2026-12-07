/** Guards the app recipe instructions against the actual preview compositions. */
import { describe, expect, it } from 'vitest';
import { dashboardLayouts } from './dashboardLayouts';
import { platformLayouts } from './platformLayouts';
import { mobileLayouts } from './mobileLayouts';

const recipe = (layouts, style) => layouts.find((layout) => layout.designStyleId === style);
const layoutText = (layout) => layout.layoutRules.join(' ');
const responsiveText = (layout) => layout.responsiveRules.join(' ');

describe('dashboard layout instructions', () => {
  it('describes the report-first visual arrangement and keeps two metric columns on narrow screens', () => {
    const minimalism = recipe(dashboardLayouts, 'minimalism');
    expect(layoutText(minimalism)).toMatch(/chart on the left.*metrics.*right/i);
    expect(responsiveText(minimalism)).toMatch(/at content widths of 680px or less/i);
    expect(responsiveText(minimalism)).toMatch(/report, metrics, then chart/i);
    expect(responsiveText(minimalism)).toMatch(/two metric columns/i);
    expect(responsiveText(recipe(dashboardLayouts, 'technical'))).toMatch(
      /metrics, chart, then report/i,
    );
  });

  it('exports only visible workspace text and identifies omitted Team columns and graphics', () => {
    for (const style of ['bento', 'editorial']) {
      expect(recipe(dashboardLayouts, style).hiddenFields).toEqual({
        'dashboard-sidebar': ['workspace'],
      });
    }
    for (const style of ['flat', 'bento', 'editorial', 'studio']) {
      expect(layoutText(recipe(dashboardLayouts, style))).toMatch(/hide the Team column/i);
    }
    expect(layoutText(recipe(dashboardLayouts, 'editorial'))).toMatch(/hide.*navigation icons/i);
    expect(layoutText(recipe(dashboardLayouts, 'technical'))).toMatch(/hide.*spark bars/i);
  });

  it('keeps Studio navigation below the content and states the separate 420px changes', () => {
    const studio = recipe(dashboardLayouts, 'studio');
    expect(responsiveText(studio)).toMatch(/navigation.*below the main content/i);
    for (const layout of dashboardLayouts) {
      expect(responsiveText(layout)).toMatch(/at content widths of 420px or less/i);
      expect(responsiveText(layout)).toMatch(/hide the workspace label/i);
      expect(responsiveText(layout)).toMatch(/table.*scroll/i);
    }
  });

  it('describes the fixed chart labels that are absent from the sample records', () => {
    for (const layout of dashboardLayouts) {
      expect(layoutText(layout)).toMatch(/fixed.*30k\/20k\/10k.*Mon–Sun.*Last 7 days/i);
    }
  });
});

describe('platform layout instructions', () => {
  it('separates workspace stacking from collection and activity changes at 460px', () => {
    for (const layout of platformLayouts) {
      const text = responsiveText(layout);
      expect(text).toMatch(/at content widths of 680px or less/i);
      expect(text).toMatch(/activity below collections/i);
      expect(text).toMatch(/activity entries.*wrap/i);
      expect(text).toMatch(/at content widths of 460px or less/i);
      expect(text).toMatch(/single collection column/i);
      expect(text).toMatch(/activity entries.*vertical list/i);
      expect(text).toMatch(/hide.*utilities/i);
    }
  });

  it('specifies asymmetric collection spans and the editorial icon omission', () => {
    expect(layoutText(recipe(platformLayouts, 'flat'))).toMatch(/first card spans both columns/i);
    expect(layoutText(recipe(platformLayouts, 'neumorphism'))).toMatch(
      /last card spans both columns/i,
    );
    expect(layoutText(recipe(platformLayouts, 'bento'))).toMatch(/1\.2:1/);
    expect(layoutText(recipe(platformLayouts, 'editorial'))).toMatch(
      /hide the search and notification icons/i,
    );
    expect(responsiveText(recipe(platformLayouts, 'brutalism'))).toMatch(
      /navigation.*below the main content/i,
    );
  });

  it('preserves featured-card splits and Bento artwork heights at the narrower breakpoint', () => {
    expect(responsiveText(recipe(platformLayouts, 'flat'))).toMatch(
      /first card retains its equal artwork\/details split/i,
    );
    expect(responsiveText(recipe(platformLayouts, 'neumorphism'))).toMatch(
      /last card retains its equal artwork\/details split/i,
    );
    const bento = responsiveText(recipe(platformLayouts, 'bento'));
    expect(bento).toMatch(/first card retains its 1\.2:1 artwork\/details split/i);
    expect(bento).toMatch(/190px.*85px.*125px/i);
  });
});

describe('mobile layout instructions', () => {
  it('uses the inclusive 300px breakpoint without inventing a Bento tile collapse', () => {
    for (const layout of mobileLayouts) {
      const text = responsiveText(layout);
      expect(text).toMatch(/at content widths of 300px or less/i);
      expect(text).toMatch(/64px/);
      expect(text).toMatch(/four navigation columns/i);
    }
    expect(responsiveText(recipe(mobileLayouts, 'bento'))).toMatch(
      /keep the two-column activity grid/i,
    );
    const studio = responsiveText(recipe(mobileLayouts, 'studio'));
    expect(studio).toMatch(/header, summary, activity list, then daily note/i);
    expect(studio).toMatch(/progress.*side by side/i);
    expect(studio).toMatch(/activity.*horizontal rows/i);
  });

  it('identifies text-only navigation and the editorial summary and activity graphics', () => {
    for (const style of ['minimalism', 'neumorphism', 'bento', 'brutalism', 'editorial']) {
      expect(layoutText(recipe(mobileLayouts, style))).toMatch(/hide the navigation icons/i);
    }
    const editorial = layoutText(recipe(mobileLayouts, 'editorial'));
    expect(editorial).toMatch(/details on the left.*value on the right/i);
    expect(editorial).toMatch(/hide the circular progress graphic/i);
    expect(editorial).toMatch(/01, 02, 03/i);
    expect(editorial).toMatch(/hide.*activity.*arrows/i);
  });

  it('does not infer a progress percentage from the authored numeric text', () => {
    for (const layout of mobileLayouts.filter((layout) => layout.designStyleId !== 'editorial')) {
      expect(layoutText(layout)).toMatch(/fixed 180\/264 progress arc independent.*text value/i);
    }
    expect(layoutText(recipe(mobileLayouts, 'editorial'))).not.toMatch(/180\/264/);
  });
});

describe('all app recipe instructions', () => {
  it('keeps implementation references and editor terminology out of user-facing rules', () => {
    for (const layout of [...dashboardLayouts, ...platformLayouts, ...mobileLayouts]) {
      const text = `${layoutText(layout)} ${responsiveText(layout)}`;
      expect(text).not.toMatch(/editable|navigation placement is|below \d+px/i);
      expect(text).not.toContain(layout.id);
    }
  });

  it('states primary heading scales from the recipe CSS rather than the baseline template', () => {
    for (const layout of dashboardLayouts) {
      const scale = layout.designStyleId === 'brutalism' ? 2.6 : 2;
      expect(layoutText(layout)).toContain(`primary heading at ${scale} times the base font size`);
    }
    for (const layout of platformLayouts) {
      const scale = layout.designStyleId === 'brutalism' ? 3 : 2.2;
      expect(layoutText(layout)).toContain(`primary heading at ${scale} times the base font size`);
    }
    for (const layout of mobileLayouts) {
      const scale = { brutalism: 2.8, editorial: 2.5, technical: 1.6 }[layout.designStyleId] ?? 2;
      expect(layoutText(layout)).toContain(`primary heading at ${scale} times the base font size`);
    }
  });
});
