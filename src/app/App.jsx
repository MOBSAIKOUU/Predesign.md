/** Composes the workspace header, design panel, and live preview. Registers browser lifecycle saving without owning design-update logic. */
import { useEffect, useRef } from 'react';
import { ToggleLeft } from 'jiggicons-react';
import { Check, TriangleAlert, X } from 'lucide-react';
import ShipbitsIcon from '../assets/shipbits/ShipbitsIcon';
import { useInterfaceTheme } from './useInterfaceTheme';
import darkLogo from '../assets/md-logo-dark.svg';
import lightLogo from '../assets/md-logo-light.svg';
import { designStore, useDesignStore } from '../design/useDesignStore';
import DesignPanel from '../editor/DesignPanel';
import PreviewPanel from '../preview/PreviewPanel';
import DownloadMarkdownButton from '../export/DownloadMarkdownButton';
import styles from './App.module.css';

const saveLabels = {
  empty: 'Saves on this device',
  saving: 'Saving changes…',
  saved: 'Saved on this device',
  invalid: 'Fresh design · old save retained',
  unavailable: 'Local saving unavailable',
};

export default function App() {
  const { interfaceTheme, toggleInterfaceTheme } = useInterfaceTheme();
  const isDarkMode = interfaceTheme === 'dark';
  const saveStatus = useDesignStore((state) => state.saveStatus);
  const saveWarning = saveStatus === 'invalid' || saveStatus === 'unavailable';
  const help = useRef(null);
  const notice = useDesignStore((state) => state.notice);
  const clearNotice = useDesignStore((state) => state.clearNotice);

  useEffect(() => {
    const panel = help.current;
    function dismiss(event) {
      if (!panel.open) return;
      if (event.type === 'keydown') {
        if (event.key !== 'Escape') return;
        panel.querySelector('summary').focus();
      } else if (panel.contains(event.target)) return;
      panel.open = false;
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', dismiss);
    };
  }, []);

  useEffect(() => {
    function flushWhenHidden() {
      if (document.visibilityState === 'hidden') designStore.getState().flushSave();
    }
    function flush() {
      designStore.getState().flushSave();
    }
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', flushWhenHidden);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', flushWhenHidden);
      flush();
    };
  }, []);

  return (
    <div className={styles.app}>
      <header className={styles.header} data-editor-chrome>
        <div className={styles.brand}>
          <img
            className={styles.brandMark}
            src={isDarkMode ? darkLogo : lightLogo}
            alt="Predesign.md logo"
            width="36"
            height="36"
          />
          <span className={styles.wordmark}>
            predesign<span className={styles.brandExtension}>.md</span>
          </span>
        </div>
        <div className={styles.headerActions}>
          <span className={styles.saveStatus} data-warning={saveWarning} role="status">
            {saveStatus === 'saved' && <Check size={16} />}
            {saveWarning && <TriangleAlert size={16} />}
            {saveLabels[saveStatus]}
          </span>
          <button
            type="button"
            className={styles.themeToggle}
            onClick={toggleInterfaceTheme}
            role="switch"
            aria-checked={isDarkMode}
            aria-label="Dark mode"
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <span>Dark mode</span>
            <ToggleLeft variant="solid" size={36} animate="none" />
          </button>
          <details ref={help} className={styles.help}>
            <summary aria-label="How Predesign.md works" title="How Predesign.md works">
              <ShipbitsIcon name="book" size={20} />
            </summary>
            <div>
              <strong>How to use</strong>
              <p>
                Try a style on different layouts. Download the typefaces, color roles and layout
                guidance for a new page or a redesign.
              </p>
              <small>
                {saveWarning
                  ? 'Download your brief before leaving.'
                  : 'Changes save in this browser.'}
              </small>
            </div>
          </details>
          <span className={styles.actionDivider} />
          <DownloadMarkdownButton />
        </div>
      </header>
      <main className={styles.workspace}>
        <DesignPanel />
        <PreviewPanel />
      </main>
      {notice && (
        <div className={styles.notice} role="status" data-editor-chrome>
          <span>{notice}</span>
          <button type="button" aria-label="Dismiss message" onClick={clearNotice}>
            <X size={13} />
          </button>
        </div>
      )}
    </div>
  );
}
