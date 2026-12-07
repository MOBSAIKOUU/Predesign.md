/** Composes the workspace header, design panel, and live preview. Registers browser lifecycle saving without owning design-update logic. */
import { useEffect } from 'react';
import { Check, ChevronRight, CircleHelp, Moon, Sun, X } from 'lucide-react';
import { useInterfaceTheme } from './useInterfaceTheme';
import darkLogo from '../assets/md-logo-dark.svg';
import lightLogo from '../assets/md-logo-light.svg';
import { designStore, useDesignStore } from '../design/useDesignStore';
import DesignPanel from '../editor/DesignPanel';
import PreviewPanel from '../preview/PreviewPanel';
import DownloadMarkdownButton from '../export/DownloadMarkdownButton';
import styles from './App.module.css';

const saveLabels = {
  empty: 'Saved on this device',
  saving: 'Saving changes…',
  saved: 'Saved on this device',
  invalid: 'Fresh design · old save retained',
  unavailable: 'Local saving unavailable',
};

export default function App() {
  const { interfaceTheme, toggleInterfaceTheme } = useInterfaceTheme();
  const isDarkMode = interfaceTheme === 'dark';
  const themeToggleLabel = isDarkMode ? 'Switch to light mode' : 'Switch to dark mode';
  const saveStatus = useDesignStore((state) => state.saveStatus);
  const notice = useDesignStore((state) => state.notice);
  const clearNotice = useDesignStore((state) => state.clearNotice);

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
            width="38"
            height="36"
          />
          <span className={styles.wordmark}>
            predesign<span className={styles.brandExtension}>.md</span>
          </span>
        </div>
        <div className={styles.breadcrumb}>
          <span>Workspace</span>
          <ChevronRight size={10} />
          <strong>Untitled design</strong>
        </div>
        <div className={styles.headerActions}>
          <span className={styles.saveStatus} role="status">
            <Check size={10} />
            {saveLabels[saveStatus]}
          </span>
          <button
            type="button"
            className={styles.themeToggle}
            onClick={toggleInterfaceTheme}
            aria-label={themeToggleLabel}
            title={themeToggleLabel}
          >
            {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <details className={styles.help}>
            <summary aria-label="How Predesign.md works">
              <CircleHelp size={16} />
            </summary>
            <div>
              <strong>How to use</strong>
              <p>
                Choose a layout. Click preview elements to edit them. Set system styles, select
                guidance, and download the Markdown brief.
              </p>
              <small>Your current design is saved in this browser.</small>
            </div>
          </details>
          <span className={styles.actionDivider} />
          <DownloadMarkdownButton />
        </div>
      </header>
      <div className={styles.workspace}>
        <DesignPanel />
        <PreviewPanel />
      </div>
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
