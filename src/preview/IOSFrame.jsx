/** Presents a mobile template inside an iOS-style phone with separate status-bar and home-indicator safe areas. */
import { BatteryFull, Signal, Wifi } from 'lucide-react';
import styles from './IOSFrame.module.css';

export default function IOSFrame({ children }) {
  return (
    <div className={styles.phone} aria-label="iOS preview frame" data-frame="ios">
      <div className={styles.screen}>
        <div className={styles.statusBar} aria-hidden="true">
          <span>9:41</span>
          <span className={styles.island} />
          <span className={styles.statusIcons}>
            <Signal size={13} />
            <Wifi size={13} />
            <BatteryFull size={17} />
          </span>
        </div>
        <div className={styles.content}>{children}</div>
        <div className={styles.homeArea} aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
}
