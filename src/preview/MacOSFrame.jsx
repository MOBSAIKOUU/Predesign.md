/** Presents desktop template content in a decorative macOS-style window. Its title-bar controls are intentionally inert. */
import { Lock, Sidebar } from 'tonticons-react';
import styles from './MacOSFrame.module.css';

export default function MacOSFrame({ children }) {
  return (
    <div className={styles.window} aria-label="macOS preview frame" data-frame="macos">
      <div className={styles.titleBar} aria-hidden="true">
        <div className={styles.trafficLights}>
          <span />
          <span />
          <span />
        </div>
        <div className={styles.address}>
          <Lock variant="glass" size={13} trigger="none" aria-hidden="true" />
          <span>predesign.md</span>
        </div>
        <Sidebar
          variant="glass"
          size={14}
          trigger="none"
          className={styles.windowIcon}
          aria-hidden="true"
        />
      </div>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
