/** Phone compositions retain the greeting, daily summary, three activities, and four destinations. */
import { ArrowRight, ChevronRight, Compass, Home, TrendingUp, User, Square } from 'lucide-react';
import SelectableElement from '../../preview/SelectableElement';
import DesignAction from '../../preview/DesignAction';
import PreviewText from '../../preview/PreviewText';
import Skeleton from '../../preview/Skeleton';
import styles from './MobileDesignPreview.module.css';

const navigationIcons = [Home, Compass, TrendingUp, User];
const compositions = {
  minimalism: styles.minimalism,
  flat: styles.flat,
  glass: styles.glass,
  neumorphism: styles.neumorphism,
  bento: styles.bento,
  brutalism: styles.brutalism,
  editorial: styles.editorial,
  technical: styles.technical,
  rounded: styles.rounded,
  studio: styles.studio,
};

function MobileNavigation({ element, selection }) {
  return (
    <div className={styles.navigation} data-design-navigation>
      <SelectableElement element={element} {...selection} className={styles.navigationItems}>
        {navigationIcons.map((Icon, index) => (
          <span className={index === 0 ? styles.active : ''} key={index}>
            <Icon size={16} />
            <small>{element.text[`item${index + 1}`]}</small>
          </span>
        ))}
      </SelectableElement>
    </div>
  );
}

function ProgressSummary({ element, button, sampleContent, selection }) {
  return (
    <section className={styles.summary} data-design-surface>
      <SelectableElement element={element} {...selection}>
        <div className={styles.summaryHeading}>
          <h2>{element.text.heading}</h2>
          <small>
            <PreviewText text={sampleContent.streak} width="24px" />
          </small>
        </div>
        <p className={styles.summaryDescription}>
          <PreviewText text={element.text.description} width="75%" />
        </p>
        <div className={styles.progressArea}>
          <div className={styles.progressRing}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="42" />
              <circle cx="50" cy="50" r="42" />
            </svg>
            <strong>{element.text.value}</strong>
          </div>
          <div className={styles.progressDetails}>
            <strong>
              <PreviewText text={element.text.caption} width="70px" />
            </strong>
            <p>
              <Skeleton width="65px" />
            </p>
            <span>
              <Skeleton width="45px" />
            </span>
          </div>
        </div>
        <DesignAction className={styles.primaryAction} element={button} {...selection}>
          <span>{button.text.label}</span>
          <ArrowRight size={13} />
        </DesignAction>
      </SelectableElement>
    </section>
  );
}

function DailyActivities({ element, sampleContent, selection }) {
  return (
    <SelectableElement element={element} {...selection} className={styles.list}>
      <div className={styles.listHeading}>
        <h2>{element.text.heading}</h2>
        <span>View all</span>
      </div>
      <div className={styles.activities}>
        {[1, 2, 3].map((number) => (
          <article className={styles.activity} data-design-surface key={number}>
            <span className={styles.activityIcon}>
              <Square size={15} />
              <small>{String(number).padStart(2, '0')}</small>
            </span>
            <div>
              <strong>{element.text[`item${number}`]}</strong>
              <p>
                <PreviewText text={sampleContent.activityDetails[number - 1]} width="70px" />
              </p>
            </div>
            <ChevronRight className={styles.activityArrow} size={13} />
          </article>
        ))}
      </div>
    </SelectableElement>
  );
}

export default function MobileDesignPreview({ design, selectedElementId, onElementSelect }) {
  const { elements, layout, template } = design;
  const selection = { selectedElementId, onElementSelect };
  const header = elements['mobile-header'];
  return (
    <div
      className={`${styles.mobile} ${compositions[layout.designStyleId]}`}
      data-design-root
      data-family="mobile"
      data-layout-style={layout.designStyleId}
      data-navigation={layout.navigation}
      data-composition={layout.composition}
    >
      <MobileNavigation element={elements['mobile-navigation']} selection={selection} />
      <main className={styles.main} data-design-main>
        <SelectableElement element={header} {...selection} className={styles.header}>
          <div className={styles.greeting}>
            <small>
              <PreviewText text={header.text.greeting} width="80px" />
            </small>
            <span className={styles.avatar}>U</span>
          </div>
          <h1>{header.text.heading}</h1>
          <p>
            <PreviewText text={header.text.description} width="75%" />
          </p>
        </SelectableElement>
        <ProgressSummary
          element={elements['mobile-summary']}
          button={elements['mobile-primary-button']}
          sampleContent={template.sampleContent}
          selection={selection}
        />
        <DailyActivities
          element={elements['mobile-list']}
          sampleContent={template.sampleContent}
          selection={selection}
        />
        <p className={styles.dailyNote}>
          <PreviewText text={template.sampleContent.dailyNote} width="90px" />
        </p>
      </main>
    </div>
  );
}
