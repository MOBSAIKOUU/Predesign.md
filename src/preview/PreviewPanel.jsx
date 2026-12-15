/** Fits a fixed skeleton inside the workspace and keeps style tokens local to that preview. */
import { useRef } from 'react';
import { useDesignStore } from '../design/useDesignStore';
import { resolveStyle } from '../design/styleDirections';
import { defaultPreviewTitle } from '../design/styleDocument';
import { previewLayouts } from './previewLayouts';
import PreviewFrame from './PreviewFrame';
import FitPreview from './FitPreview';
import StyleSkeleton from './StyleSkeleton';
import usePreviewMotion from './usePreviewMotion';
import styles from './PreviewPanel.module.css';

export default function PreviewPanel() {
  const document = useDesignStore((state) => state.design);
  const replayCount = useDesignStore((state) => state.previewMotionReplayCount);
  const paused = useDesignStore((state) => state.previewMotionPaused);
  const containerRef = useRef(null);
  const { styleId, systemStyles, motion, preview } = document;
  const layout = previewLayouts[preview.layoutId];
  const style = resolveStyle(styleId, systemStyles);
  const onActiveChange = useDesignStore((state) => state.setMotionActive);
  usePreviewMotion({
    onActiveChange,
    containerRef,
    motion,
    templateId: preview.layoutId,
    replayCount,
    paused,
  });

  const variables = {
    '--preview-accent': systemStyles.primaryColor,
    '--preview-background': systemStyles.backgroundColor,
    '--preview-surface': systemStyles.surfaceColor,
    '--preview-text': systemStyles.textColor,
    '--preview-muted': systemStyles.mutedColor,
    '--preview-border': systemStyles.borderColor,
    '--preview-title-family': style.fontFamily,
    '--preview-body-family': style.bodyFamily,
    '--preview-font-size': systemStyles.baseFontSize + 'px',
    '--preview-title-size': style.titleSize + 'px',
    '--preview-narrow-title-size': style.narrowTitleSize + 'px',
    '--preview-title-weight': style.type.weight,
    '--preview-title-leading': style.type.lineHeight,
    '--preview-title-tracking': style.type.tracking,
    '--preview-radius': systemStyles.cornerRadius + 'px',
    '--preview-control-radius': style.controlRadius + 'px',
    '--preview-border-width': style.border + 'px',
    '--preview-gap': style.space.gap + 'px',
    '--preview-inset': style.space.inset + 'px',
    '--preview-padding': style.space.padding + 'px',
    '--preview-shadow': style.surfaceShadow,
  };

  return (
    <section className={styles.panel} aria-label="Website preview">
      <FitPreview
        key={preview.layoutId}
        width={layout.width + (layout.frame === 'ios' ? 16 : 2)}
        toolbarStart={<strong className={styles.layoutName}>{layout.label}</strong>}
        toolbarEnd={
          <span className={styles.dimensions}>
            {layout.width} × {layout.height}
          </span>
        }
      >
        <div className={styles.frameArea} style={variables} ref={containerRef}>
          <PreviewFrame frameType={layout.frame}>
            <StyleSkeleton
              layoutId={preview.layoutId}
              layout={layout}
              styleId={styleId}
              title={preview.title.trim() || defaultPreviewTitle}
            />
          </PreviewFrame>
        </div>
      </FitPreview>
    </section>
  );
}
