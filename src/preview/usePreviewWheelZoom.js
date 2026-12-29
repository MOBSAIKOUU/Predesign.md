/** Adds Ctrl/Command-wheel zoom without blocking ordinary scrolling, and keeps the point under the pointer steady while zooming. */
import { useEffect, useLayoutEffect, useRef } from 'react';

export default function usePreviewWheelZoom(viewportRef, contentRef, scale, setZoom) {
  const anchorRef = useRef(null);
  const scaleRef = useRef(scale);

  useLayoutEffect(() => {
    scaleRef.current = scale;
  }, [scale]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;

    function handleWheel(event) {
      if (!(event.ctrlKey || event.metaKey) || event.deltaY === 0) return;

      // A native non-passive listener prevents browser-page zoom for this gesture only.
      event.preventDefault();
      const currentScale = scaleRef.current;
      if ((currentScale <= 0.1 && event.deltaY > 0) || (currentScale >= 2 && event.deltaY < 0)) {
        anchorRef.current = null;
        return;
      }
      const content = contentRef.current;
      if (!content) return;
      const bounds = content.getBoundingClientRect();
      anchorRef.current = {
        pointerX: event.clientX,
        pointerY: event.clientY,
        contentX: (event.clientX - bounds.left) / currentScale,
        contentY: (event.clientY - bounds.top) / currentScale,
      };

      // Wheel deltas can be expressed in pixels, lines, or whole pages.
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1;
      const factor = Math.exp(-event.deltaY * unit * 0.002);
      setZoom((previous) => Math.min(2, Math.max(0.1, (previous ?? currentScale) * factor)));
    }

    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', handleWheel);
  }, [viewportRef, contentRef, setZoom]);

  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    anchorRef.current = null;
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;
    const bounds = content.getBoundingClientRect();
    viewport.scrollLeft += bounds.left + anchor.contentX * scale - anchor.pointerX;
    viewport.scrollTop += bounds.top + anchor.contentY * scale - anchor.pointerY;
  }, [viewportRef, contentRef, scale]);
}
