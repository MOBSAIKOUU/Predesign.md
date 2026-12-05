/** Presents desktop template content in a decorative macOS-style window. Its title-bar controls are intentionally inert. */
import { LockKeyhole, PanelTop } from 'lucide-react';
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
          <LockKeyhole size={10} />
          <span>your-website.com</span>
        </div>
        <PanelTop size={14} className={styles.windowIcon} />
      </div>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
