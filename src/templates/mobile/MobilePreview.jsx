/** Renders a fixed mobile screen with editable greeting, summary, activity list, action, and bottom navigation. */
import {
  ArrowRight,
  ChevronRight,
  Compass,
  Home,
  Leaf,
  Square,
  TrendingUp,
  User,
} from 'lucide-react';
import SelectableElement from '../../preview/SelectableElement';
import Skeleton from '../../preview/Skeleton';
import PreviewText from '../../preview/PreviewText';
import styles from './MobilePreview.module.css';
import MobileDesignPreview from './MobileDesignPreview';

export default function MobilePreview({ design, selectedElementId, onElementSelect }) {
  if (design.layout) {
    return (
      <MobileDesignPreview
        design={design}
        selectedElementId={selectedElementId}
        onElementSelect={onElementSelect}
      />
    );
  }
  const { elements } = design;
  const header = elements['mobile-header'];
  const summary = elements['mobile-summary'];
  const button = elements['mobile-primary-button'];
  const list = elements['mobile-list'];
  const navigation = elements['mobile-navigation'];
  const selection = { selectedElementId, onElementSelect };
  const activities = [
    {
      icon: Square,
      detail: design.template.sampleContent.activityDetails[0],
      style: 'reflection',
    },
    { icon: Square, detail: design.template.sampleContent.activityDetails[1], style: 'focus' },
    { icon: Square, detail: design.template.sampleContent.activityDetails[2], style: 'unwind' },
  ];
  const navigationIcons = [Home, Compass, TrendingUp, User];

  return (
    <div className={styles.mobile}>
      <main className={styles.main}>
        <SelectableElement element={header} {...selection} className={styles.header}>
          <div className={styles.greeting}>
            <small>
              <PreviewText text={header.text.greeting} width="75px" />
            </small>
            <span className={styles.avatar}>U</span>
          </div>
          <h1>{header.text.heading}</h1>
          <p>
            <PreviewText text={header.text.description} width="70%" />
          </p>
        </SelectableElement>

        <SelectableElement element={summary} {...selection} className={styles.summary}>
          <div className={styles.summaryTop}>
            <span>
              <Leaf size={13} />
              {summary.text.heading}
            </span>
            <span>
              <PreviewText text={design.template.sampleContent.streak} width="25px" />
            </span>
          </div>
          <p>
            <PreviewText text={summary.text.description} width="70%" />
          </p>
          <div className={styles.progressArea}>
            <div className={styles.progressRing}>
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="43" />
                <circle cx="50" cy="50" r="43" />
              </svg>
              <span>
                <strong>{summary.text.value}</strong>
                <small>
                  <Skeleton width="24px" />
                </small>
              </span>
            </div>
            <div className={styles.progressDetails}>
              <strong>
                <PreviewText text={summary.text.caption} width="75px" />
              </strong>
              <p>
                <Skeleton width="65px" />
              </p>
              <span>
                <Skeleton width="50px" />
              </span>
            </div>
          </div>
          <SelectableElement element={button} {...selection} className={styles.primaryButton}>
            <span>{button.text.label}</span>
            <ArrowRight size={13} />
          </SelectableElement>
        </SelectableElement>

        <SelectableElement element={list} {...selection} className={styles.list}>
          <div className={styles.listHeading}>
            <h2>{list.text.heading}</h2>
            <span>View all</span>
          </div>
          {activities.map(({ icon: Icon, detail, style }, index) => (
            <div className={styles.activity} key={style}>
              <span className={`${styles.activityIcon} ${styles[style]}`}>
                <Icon size={17} />
              </span>
              <div>
                <strong>{list.text[`item${index + 1}`]}</strong>
                <small>
                  <PreviewText text={detail} width="80px" />
                </small>
              </div>
              <ChevronRight size={13} />
            </div>
          ))}
        </SelectableElement>
        <div className={styles.dailyNote}>
          <PreviewText text={design.template.sampleContent.dailyNote} width="90px" />
        </div>
      </main>

      <SelectableElement element={navigation} {...selection} className={styles.navigation}>
        {navigationIcons.map((Icon, index) => (
          <span className={index === 0 ? styles.active : ''} key={index}>
            <Icon size={18} />
            <small>{navigation.text[`item${index + 1}`]}</small>
          </span>
        ))}
      </SelectableElement>
    </div>
  );
}
