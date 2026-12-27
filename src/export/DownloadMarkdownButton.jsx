/** Turns the current validated design into a downloadable Markdown brief and reports success or export errors. */
import { useState } from 'react';
import { Check, Download } from 'tonticons-react';
import { useDesignStore } from '../design/useDesignStore';
import { createDesignMarkdown } from './createDesignMarkdown';
import { downloadMarkdown } from './downloadMarkdown';
import styles from './DownloadMarkdownButton.module.css';

export default function DownloadMarkdownButton() {
  const document = useDesignStore((state) => state.design);
  const [downloaded, setDownloaded] = useState(null);
  const showNotice = useDesignStore((state) => state.showNotice);

  function handleDownload() {
    try {
      downloadMarkdown(createDesignMarkdown(document), `predesign-${document.styleId}.md`);
      setDownloaded(document);
      showNotice('Markdown download started');
    } catch {
      setDownloaded(null);
      showNotice(
        'The brief could not be downloaded. Please check your design settings and try again.',
      );
    }
  }

  return (
    <div className={styles.container}>
      <button type="button" className={styles.button} onClick={handleDownload}>
        {downloaded === document ? (
          <Check variant="glass" size={14} aria-hidden="true" />
        ) : (
          <Download variant="glass" size={14} aria-hidden="true" />
        )}
        <span>
          Download <span className={styles.extension}>.md</span>
        </span>
      </button>
    </div>
  );
}
