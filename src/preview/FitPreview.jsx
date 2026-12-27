/** Fits the frame with room for its shadow and provides independent zoom controls with native scrolling for enlarged views. */
import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, Desktop, Minus, Mobile, Plus } from 'tonticons-react';
import usePreviewWheelZoom from './usePreviewWheelZoom';
import styles from './FitPreview.module.css';

const maximumShadowSpace = 32;
const zoomLevels = [0.1, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];

export default function FitPreview({ children, width, layout }) {
  const Device = layout.frame === 'ios' ? Mobile : Desktop;
  const viewportRef = useRef(null);
  const contentRef = useRef(null);
  const [measurements, setMeasurements] = useState({ width: 0, height: 0, contentHeight: 0 });
  const [zoom, setZoom] = useState(null);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;

    function measure() {
      const next = {
        width: viewport.clientWidth,
        height: viewport.clientHeight,
        // Offset height excludes the view transform, preventing scale feedback.
        contentHeight: content.offsetHeight,
      };
      setMeasurements((previous) =>
        previous.width === next.width &&
        previous.height === next.height &&
        previous.contentHeight === next.contentHeight
          ? previous
          : next,
      );
    }

    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  // Very short viewports need more space for a clickable frame than for its scaled-down shadow.
  const shadowSpace = Math.min(
    measurements.width <= 500 || measurements.height <= 320 ? 16 : maximumShadowSpace,
    Math.floor(measurements.height / 6),
  );
  const availableWidth = Math.max(1, measurements.width - shadowSpace * 2);
  const availableHeight = Math.max(1, measurements.height - shadowSpace * 2);
  const fitScale = measurements.contentHeight
    ? Math.min(1, availableWidth / width, availableHeight / measurements.contentHeight)
    : 1;
  const scale = zoom ?? fitScale;
  const scaledWidth = width * scale;
  const scaledHeight = measurements.contentHeight * scale;
  const stageWidth = Math.max(measurements.width, scaledWidth + shadowSpace * 2);
  const stageHeight = Math.max(measurements.height, scaledHeight + shadowSpace * 2);
  const smallerZoom = zoomLevels.findLast((level) => level < scale - 0.001);
  const largerZoom = zoomLevels.find((level) => level > scale + 0.001);
  const customZoom = zoom !== null && !zoomLevels.includes(zoom);

  usePreviewWheelZoom(viewportRef, contentRef, scale, setZoom);

  function changeZoom(nextZoom) {
    setZoom(nextZoom);
    // Manual changes start at the frame's top rather than retaining a cropped scroll position.
    viewportRef.current.scrollTop = 0;
    viewportRef.current.scrollLeft = 0;
  }

  function fitPreview() {
    changeZoom(null);
  }

  return (
    <div className={styles.viewer}>
      <div className={styles.toolbar} data-editor-chrome role="group" aria-label="Preview toolbar">
        <div
          className={styles.layout}
          title={`${layout.label} · ${layout.width} × ${layout.height}`}
        >
          <Device variant="glass" size={16} aria-hidden="true" />
          <strong>{layout.label}</strong>
          <span>
            {layout.width} × {layout.height}
          </span>
        </div>
        <div className={styles.controls} role="group" aria-label="Preview view controls">
          <button
            type="button"
            aria-label="Zoom out"
            title="Zoom out"
            disabled={smallerZoom === undefined}
            onClick={() => changeZoom(smallerZoom)}
          >
            <Minus variant="glass" size={16} aria-hidden="true" />
          </button>
          <div className={styles.zoom}>
            <span aria-hidden="true">{Math.round(scale * 100)}%</span>
            <ChevronDown variant="glass" size={13} aria-hidden="true" />
            <select
              aria-label="Preview zoom"
              title="Ctrl/⌘ + scroll to zoom"
              value={zoom ?? 'fit'}
              onChange={(event) =>
                event.target.value === 'fit' ? fitPreview() : changeZoom(Number(event.target.value))
              }
            >
              <option value="fit">Fit ({Math.round(fitScale * 100)}%)</option>
              {customZoom && <option value={zoom}>{Math.round(zoom * 100)}%</option>}
              {zoomLevels.map((level) => (
                <option key={level} value={level}>
                  {level * 100}%
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            aria-label="Zoom in"
            title="Zoom in"
            disabled={largerZoom === undefined}
            onClick={() => changeZoom(largerZoom)}
          >
            <Plus variant="glass" size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Fit preview"
            aria-pressed={zoom === null}
            onClick={fitPreview}
          >
            Fit
          </button>
        </div>
      </div>
      <div
        ref={viewportRef}
        className={styles.viewport}
        role="group"
        aria-label="Preview canvas"
        aria-description="Scroll to move. Hold Ctrl or Command while scrolling to zoom."
        tabIndex={0}
      >
        <div className={styles.stage} style={{ width: stageWidth, height: stageHeight }}>
          <div
            ref={contentRef}
            className={styles.content}
            style={{
              width,
              left: (stageWidth - scaledWidth) / 2,
              top: (stageHeight - scaledHeight) / 2,
              transform: `scale(${scale})`,
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
