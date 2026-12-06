/** Draws quiet, static text or image placeholders for template content; it never represents a running network request. */
import { ImageIcon } from 'lucide-react';
import styles from './Skeleton.module.css';

export default function Skeleton({ lines = 1, width = '100%', image = false }) {
  return (
    <span
      aria-hidden="true"
      data-preview-skeleton=""
      className={image ? styles.image : styles.text}
      style={{ width }}
    >
      {image ? (
        <ImageIcon size={30} strokeWidth={1} />
      ) : (
        Array.from({ length: lines }, (_, index) => <span className={styles.bar} key={index} />)
      )}
    </span>
  );
}
