/** Connects the current document to its template and frame while applying preview-only design variables. */
import { useRef } from 'react';
import { Code2, Monitor, MousePointer2, Smartphone } from 'lucide-react';
import { useDesignStore } from '../design/useDesignStore';
import { resolveDesign } from '../design/resolveDesign';
import PreviewFrame from './PreviewFrame';
import FitPreview from './FitPreview';
import DashboardPreview from '../templates/dashboard/DashboardPreview';
import PlatformPreview from '../templates/platform/PlatformPreview';
import MobilePreview from '../templates/mobile/MobilePreview';
import PagePreview from '../templates/pages/PagePreview';
import styles from './PreviewPanel.module.css';
import { resolveMotion } from '../motion/motionProfiles';
import usePreviewMotion from './usePreviewMotion';
import motionStyles from '../motion/PreviewMotion.module.css';
import materialStyles from './DesignMaterials.module.css';
import { getAppearanceTokens } from '../design/appearanceTokens';

const previewComponents = {
  dashboard: DashboardPreview,
  platform: PlatformPreview,
  mobile: MobilePreview,
  landing: PagePreview,
  storefront: PagePreview,
  portfolio: PagePreview,
  editorial: PagePreview,
};

export default function PreviewPanel() {
  const document = useDesignStore((state) => state.design);
  const selectedElementId = useDesignStore((state) => state.selectedElementId);
  const selectElement = useDesignStore((state) => state.selectElement);
  const replayCount = useDesignStore((state) => state.previewMotionReplayCount);
  const paused = useDesignStore((state) => state.previewMotionPaused);
  const containerRef = useRef(null);
  const design = resolveDesign(document);
  const { systemStyles: theme, template, motion } = design;
  const motionTokens = resolveMotion(motion);
  const appearance = getAppearanceTokens(theme);
  const materialTokens = appearance.shadows;
  const { reducedMotion } = usePreviewMotion({
    containerRef,
    motion,
    templateId: template.id,
    replayCount,
    paused,
  });
  const motionEnabled = motionTokens.enabled && !paused && !reducedMotion;
  const TemplatePreview = previewComponents[template.id];
  const FrameIcon = template.previewFrame === 'ios' ? Smartphone : Monitor;
  const variables = {
    '--preview-accent': theme.primaryColor,
    '--preview-accent-text': appearance.accentForeground,
    '--preview-background': theme.backgroundColor,
    '--preview-surface': theme.surfaceColor,
    '--preview-text': theme.textColor,
    '--preview-muted': theme.mutedColor,
    '--preview-border': theme.borderColor,
    '--preview-font-family': appearance.fontFamily,
    '--preview-font-size': `${theme.baseFontSize}px`,
    '--preview-radius': `${theme.cornerRadius}px`,
    '--preview-card-padding': `${appearance.cardPadding}px`,
    '--preview-density-offset': `${appearance.recipePaddingAdjustment}px`,
    '--preview-shadow': materialTokens.surfaceShadow,
    '--preview-raised-shadow': materialTokens.raisedShadow,
    '--preview-inset-shadow': materialTokens.insetShadow,
    '--preview-hard-shadow': materialTokens.hardShadow,
    '--preview-hover-y': `${motionTokens.hoverTranslateY}px`,
    '--preview-hover-scale': motionTokens.hoverScale,
    '--preview-hover-duration': `${motionTokens.hoverDuration}ms`,
    '--preview-hover-easing': motionTokens.easing,
  };

  return (
    <section className={styles.panel} aria-label="Website preview">
      <FitPreview
        key={template.id}
        maxWidth={template.previewFrame === 'ios' ? 342 : 1060}
        toolbarStart={
          <div className={styles.previewLabel}>
            <span className={styles.liveDot} />
            Live preview<span className={styles.divider}>/</span>
            <strong className={styles.layoutName}>{template.shortLabel}</strong>
          </div>
        }
        toolbarEnd={
          <span className={styles.frameLabel}>
            <FrameIcon size={12} />
            {template.previewFrame === 'ios' ? 'iOS frame' : 'macOS frame'}
          </span>
        }
      >
        <div
          ref={containerRef}
          className={`${styles.frameArea} ${materialStyles.materials} ${motionStyles.container} ${motionEnabled ? motionStyles.enabled : ''}`}
          style={variables}
          data-style-preset={document.presetId ?? 'custom'}
          data-design-style={design.layout?.designStyleId ?? 'default'}
          data-motion-profile={motion.profileId}
          data-motion-intensity={motion.intensity}
        >
          <PreviewFrame frameType={template.previewFrame}>
            <TemplatePreview
              design={design}
              selectedElementId={selectedElementId}
              onElementSelect={selectElement}
            />
          </PreviewFrame>
        </div>
      </FitPreview>
      <div className={styles.canvasFooter} data-editor-chrome>
        <span>
          <MousePointer2 size={11} />
          Click an element to edit its details
        </span>
        <span>{design.material?.label ?? 'Default layout'}</span>
      </div>
      <div className={styles.workspaceFooter} data-editor-chrome>
        <span>Single page preview</span>
        <span>
          <Code2 size={11} />
          Export as Markdown
        </span>
      </div>
    </section>
  );
}
