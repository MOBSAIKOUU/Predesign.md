/** Renders a fixed mobile screen with editable greeting, summary, activity list, action, and bottom navigation. */
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Flame,
  Headphones,
  Home,
  Leaf,
  Moon,
  TrendingUp,
  User,
} from 'lucide-react';
import SelectableElement from '../../preview/SelectableElement';
import styles from './MobilePreview.module.css';

export default function MobilePreview({ design, selectedElementId, onElementSelect }) {
  const { elements } = design;
  const header = elements['mobile-header'];
  const summary = elements['mobile-summary'];
  const button = elements['mobile-primary-button'];
  const list = elements['mobile-list'];
  const navigation = elements['mobile-navigation'];
  const selection = { selectedElementId, onElementSelect };
  const activities = [
    {
      icon: BookOpen,
      detail: design.template.sampleContent.activityDetails[0],
      style: 'reflection',
    },
    { icon: Headphones, detail: design.template.sampleContent.activityDetails[1], style: 'focus' },
    { icon: Moon, detail: design.template.sampleContent.activityDetails[2], style: 'unwind' },
  ];
  const navigationIcons = [Home, Compass, TrendingUp, User];

  return (
    <div className={styles.mobile}>
      <main className={styles.main}>
        <SelectableElement element={header} {...selection} className={styles.header}>
          <div className={styles.greeting}>
            <small>{header.text.greeting}</small>
            <span className={styles.avatar}>J</span>
          </div>
          <h1>{header.text.heading}</h1>
          <p>{header.text.description}</p>
        </SelectableElement>

        <SelectableElement element={summary} {...selection} className={styles.summary}>
          <div className={styles.summaryTop}>
            <span>
              <Leaf size={13} />
              {summary.text.heading}
            </span>
            <span>
              <Flame size={12} />7 days
            </span>
          </div>
          <p>{summary.text.description}</p>
          <div className={styles.progressArea}>
            <div className={styles.progressRing}>
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="43" />
                <circle cx="50" cy="50" r="43" />
              </svg>
              <span>
                <strong>{summary.text.value}</strong>
                <small>completed</small>
              </span>
            </div>
            <div className={styles.progressDetails}>
              <strong>{summary.text.caption}</strong>
              <p>2 goals remaining</p>
              <span>
                <Check size={9} />
                Progress saved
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
                <small>{detail}</small>
              </div>
              <ChevronRight size={13} />
            </div>
          ))}
        </SelectableElement>
        <div className={styles.dailyNote}>
          {design.template.sampleContent.dailyNote}
          <span>DAILY SUMMARY</span>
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
