/** Verifies the upgraded Markdown engine beats the frozen v1 baseline across all quality dimensions. */
import { expect, it } from 'vitest';
import { createDesignMarkdownBaseline, runBenchmark } from '../../scripts/benchmark-markdown.mjs';
import { createDesignMarkdown } from './createDesignMarkdown';

it('outperforms the v1 baseline and hits perfection on quality, hygiene, and determinism', () => {
  const baseline = runBenchmark(createDesignMarkdownBaseline, { passes: 2, perfIterations: 100 });
  const improved = runBenchmark(createDesignMarkdown, { passes: 2, perfIterations: 100 });

  expect(improved.overall).toBeGreaterThan(baseline.overall + 30);
  expect(improved.overall).toBe(100);
  expect(improved.determinism).toBe(100);
  expect(improved.averages.tokenCompleteness).toBe(100);
  expect(improved.averages.accessibility).toBe(100);
  expect(improved.averages.shapeElevation).toBe(100);
  expect(improved.averages.layoutPrecision).toBe(100);
  expect(improved.averages.principlesIntegration).toBe(100);
  expect(improved.averages.previewHygiene).toBe(100);
});
