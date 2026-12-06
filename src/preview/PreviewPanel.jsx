/** Connects the current document to its template and frame while applying preview-only design variables. */
import { Circle, Code2, Monitor, MousePointer2, Smartphone } from 'lucide-react';
import { useDesignStore } from '../design/useDesignStore';
import { resolveDesign } from '../design/resolveDesign';
import { fontFamilies } from '../design/fontOptions';
import PreviewFrame from './PreviewFrame';
import FitPreview from './FitPreview';
import { getContrastingText } from './previewTheme';
import DashboardPreview from '../templates/dashboard/DashboardPreview';
import PlatformPreview from '../templates/platform/PlatformPreview';
import MobilePreview from '../templates/mobile/MobilePreview';
import PagePreview from '../templates/pages/PagePreview';
import styles from './PreviewPanel.module.css';

const previewComponents = {
  dashboard: DashboardPreview,
  platform: PlatformPreview,
  mobile: MobilePreview,
  landing: PagePreview,
  storefront: PagePreview,
  portfolio: PagePreview,
  editorial: PagePreview,
};
const shadows = { none: 'none', soft: '0 1px 3px #00000003', elevated: '0 5px 15px #00000012' };

export default function PreviewPanel() {
  const document = useDesignStore((state) => state.design);
  const selectedElementId = useDesignStore((state) => state.selectedElementId);
  const selectElement = useDesignStore((state) => state.selectElement);
  const design = resolveDesign(document);
  const { systemStyles: theme, template } = design;
  const TemplatePreview = previewComponents[template.id];
  const FrameIcon = template.previewFrame === 'ios' ? Smartphone : Monitor;
  const variables = {
    '--preview-accent': theme.primaryColor,
    '--preview-accent-text': getContrastingText(theme.primaryColor),
    '--preview-background': theme.backgroundColor,
    '--preview-surface': theme.surfaceColor,
    '--preview-text': theme.textColor,
    '--preview-muted': theme.mutedColor,
    '--preview-border': theme.borderColor,
    '--preview-font-family': fontFamilies[theme.fontFamily],
    '--preview-font-size': `${theme.baseFontSize}px`,
    '--preview-radius': `${theme.cornerRadius}px`,
    '--preview-card-padding': theme.density === 'compact' ? '10px' : '14px',
    '--preview-shadow': shadows[theme.shadow],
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
        <div className={styles.frameArea} style={variables}>
          <PreviewFrame frameType={template.previewFrame}>
            <TemplatePreview
              design={design}
              selectedElementId={selectedElementId}
              onElementSelect={selectElement}
            />
          </PreviewFrame>
        </div>
      </FitPreview>
      <div className={styles.canvasFooter}>
        <span>
          <MousePointer2 size={11} />
          Click an element to edit its details
        </span>
        <span>
          <Circle size={7} />
          Fixed section order
        </span>
      </div>
      <div className={styles.workspaceFooter}>
        <span>SINGLE PAGE PREVIEW</span>
        <span>
          <Code2 size={11} />
          Export as Markdown
        </span>
      </div>
    </section>
  );
}
