/** Guards instruction grouping against the actual default and structural renderer hierarchies. */
import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { createDefaultDesign } from '../design/createDefaultDesign';
import { resolveDesign } from '../design/resolveDesign';
import { getPresetsForTemplate } from '../design/presets/presetCatalog';
import { getEntranceRegionIds } from './contentRegions';
import DashboardPreview from '../templates/dashboard/DashboardPreview';
import PlatformPreview from '../templates/platform/PlatformPreview';
import MobilePreview from '../templates/mobile/MobilePreview';
import PagePreview from '../templates/pages/PagePreview';

const renderers = {
  dashboard: DashboardPreview,
  platform: PlatformPreview,
  mobile: MobilePreview,
  landing: PagePreview,
  storefront: PagePreview,
  portfolio: PagePreview,
  editorial: PagePreview,
};
const cases = Object.keys(renderers).flatMap((family) => [
  { family, presetId: null, kind: 'default' },
  { family, presetId: getPresetsForTemplate(family)[0].id, kind: 'structural' },
]);
afterEach(cleanup);

it.each(cases)(
  'matches $family $kind entrance grouping to rendered regions',
  ({ family, presetId }) => {
    const design = resolveDesign({ ...createDefaultDesign(family), presetId });
    const Preview = renderers[family];
    const { container } = render(
      <Preview design={design} selectedElementId={null} onElementSelect={() => {}} />,
    );
    const roots = [...container.querySelectorAll('[data-preview-element]')].filter(
      (element) => !element.parentElement.closest('[data-preview-element]'),
    );
    expect(getEntranceRegionIds(design)).toEqual(roots.map((element) => element.dataset.elementId));
  },
);
