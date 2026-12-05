/** Measures the available canvas and unscaled frame, then centers a uniformly scaled preview without changing design values. */
import { useLayoutEffect, useRef, useState } from 'react';
import styles from './FitPreview.module.css';

export default function FitPreview({ children }) {
  const viewportRef = useRef(null);
  const contentRef = useRef(null);
  const [fit, setFit] = useState({ scale: 1, top: 0 });

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;

    function measure() {
      const availableHeight = viewport.clientHeight;
      const naturalHeight = content.offsetHeight;
      if (!availableHeight || !naturalHeight) return;

      const scale = Math.min(1, availableHeight / naturalHeight);
      const top = (availableHeight - naturalHeight * scale) / 2;
      setFit((previous) =>
        previous.scale === scale && previous.top === top ? previous : { scale, top },
      );
    }

    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }

    // Offset height ignores transforms, so fitting cannot feed its own scale back into measurement.
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={viewportRef} className={styles.viewport} role="group" aria-label="Preview canvas">
      <div
        ref={contentRef}
        className={styles.content}
        style={{ top: fit.top, transform: `scale(${fit.scale})` }}
      >
        {children}
      </div>
    </div>
  );
}
