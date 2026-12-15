/** Presents desktop template content in a decorative macOS-style window. Its title-bar controls are intentionally inert. */
import { PanelTop } from 'lucide-react';
import ShipbitsIcon from '../assets/shipbits/ShipbitsIcon';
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
          <ShipbitsIcon name="lock" size={13} />
          <span>predesign.md</span>
        </div>
        <PanelTop size={14} className={styles.windowIcon} />
      </div>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
