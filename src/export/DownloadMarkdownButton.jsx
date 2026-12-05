/** Turns the current validated design into a downloadable Markdown brief and reports success or export errors. */
import { useState } from 'react';
import { ArrowDownToLine, Check } from 'lucide-react';
import { useDesignStore } from '../design/useDesignStore';
import { createDesignMarkdown } from './createDesignMarkdown';
import { downloadMarkdown } from './downloadMarkdown';
import styles from './DownloadMarkdownButton.module.css';

export default function DownloadMarkdownButton() {
  const document = useDesignStore((state) => state.design);
  const [feedback, setFeedback] = useState('');

  function handleDownload() {
    try {
      downloadMarkdown(createDesignMarkdown(document), `predesign-${document.templateId}.md`);
      setFeedback('Your design brief has been downloaded.');
    } catch {
      setFeedback(
        'The brief could not be downloaded. Please check your design settings and try again.',
      );
    }
  }

  return (
    <div className={styles.container}>
      <button type="button" className={styles.button} onClick={handleDownload}>
        {feedback.startsWith('Your') ? <Check size={13} /> : <ArrowDownToLine size={13} />}
        <span>
          Download <span className={styles.extension}>.md</span>
        </span>
      </button>
      <span className={styles.feedback} role="status">
        {feedback}
      </span>
    </div>
  );
}
