/** Presents a mobile template inside an iOS-style phone with separate status-bar and home-indicator safe areas. */
import styles from './IOSFrame.module.css';

function StatusSignalIcon() {
  return (
    <svg width="13" height="11" viewBox="0 0 13 11" fill="currentColor" aria-hidden="true">
      <rect x="0" y="7" width="2" height="4" rx="0.6" />
      <rect x="3.5" y="5" width="2" height="6" rx="0.6" />
      <rect x="7" y="2.5" width="2" height="8.5" rx="0.6" />
      <rect x="10.5" y="0" width="2" height="11" rx="0.6" />
    </svg>
  );
}

function StatusWifiIcon() {
  return (
    <svg
      width="13"
      height="11"
      viewBox="0 0 13 11"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M1 3.4a7.8 7.8 0 0 1 11 0" />
      <path d="M3.2 5.9a4.7 4.7 0 0 1 6.6 0" />
      <circle cx="6.5" cy="9" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function StatusBatteryIcon() {
  return (
    <svg width="18" height="11" viewBox="0 0 18 11" fill="none" aria-hidden="true">
      <rect
        x="0.75"
        y="1.25"
        width="14.5"
        height="8.5"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <rect x="2.6" y="3.1" width="10.8" height="4.8" rx="1" fill="currentColor" />
      <path d="M16.5 4v3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export default function IOSFrame({ children }) {
  return (
    <div className={styles.phone} aria-label="iOS preview frame" data-frame="ios">
      <div className={styles.screen}>
        <div className={styles.statusBar} aria-hidden="true">
          <span>9:41</span>
          <span className={styles.island} />
          <span className={styles.statusIcons}>
            <StatusSignalIcon />
            <StatusWifiIcon />
            <StatusBatteryIcon />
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
