/** Keeps collection content and activity editable while recipes own workspace geometry. */
import { ArrowRight, Layers, Plus, Search, Bell } from 'lucide-react';
import SelectableElement from '../../preview/SelectableElement';
import DesignAction from '../../preview/DesignAction';
import PreviewText from '../../preview/PreviewText';
import Skeleton from '../../preview/Skeleton';
import styles from './PlatformDesignPreview.module.css';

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
const collectionKeys = ['card1', 'card2', 'card3'];

function WorkspaceNavigation({ element, selection }) {
  return (
    <header className={styles.navigation} data-design-navigation>
      <SelectableElement element={element} {...selection} className={styles.navigationContent}>
        <strong className={styles.brand}>
          <Layers size={20} />
          {element.text.brand}
        </strong>
        <nav aria-label="Sample platform navigation">
          {[1, 2, 3].map((index) => (
            <span className={index === 2 ? styles.active : ''} key={index}>
              {element.text[`item${index}`]}
            </span>
          ))}
        </nav>
        <span className={styles.utilities}>
          <Search size={15} />
          <Bell size={15} />
          <span>U</span>
        </span>
      </SelectableElement>
    </header>
  );
}

function Collections({ element, sampleContent, selection }) {
  return (
    <SelectableElement element={element} {...selection} className={styles.collections}>
      <div className={styles.sectionHeading}>
        <h2>{element.text.heading}</h2>
        <small>3 collections</small>
      </div>
      <div className={styles.collectionGrid}>
        {collectionKeys.map((key, index) => (
          <article className={styles.collectionCard} data-design-surface key={key}>
            <div className={styles.artwork} aria-hidden="true">
              <Skeleton image />
            </div>
            <div className={styles.cardDetails}>
              <small>
                <PreviewText text={sampleContent.collectionCategories[index]} width="55px" />
              </small>
              <h3>{element.text[key]}</h3>
              <p>
                <Skeleton width="75%" />
              </p>
              <div className={styles.cardFooter}>
                <span>
                  <Layers size={11} />
                  {sampleContent.collectionCounts[index]}
                </span>
                <ArrowRight size={14} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </SelectableElement>
  );
}

function RecentActivity({ element, sampleContent, selection }) {
  return (
    <aside className={styles.activity} data-design-surface>
      <SelectableElement element={element} {...selection}>
        <h2>{element.text.heading}</h2>
        <p className={styles.description}>
          <PreviewText text={element.text.description} width="85%" />
        </p>
        <div className={styles.activityRows}>
          {sampleContent.activity.map((label, index) => (
            <div className={styles.activityItem} key={index}>
              <span className={styles.avatar}>{index + 1}</span>
              <div>
                <strong>{label}</strong>
                <p>
                  <Skeleton width="70px" />
                </p>
                <small>
                  <Skeleton width="45px" />
                </small>
              </div>
            </div>
          ))}
        </div>
        <span className={styles.activityLink}>
          See all activity <ArrowRight size={12} />
        </span>
      </SelectableElement>
    </aside>
  );
}

export default function PlatformDesignPreview({ design, selectedElementId, onElementSelect }) {
  const { elements, layout, template } = design;
  const selection = { selectedElementId, onElementSelect };
  const header = elements['platform-header'];
  const button = elements['platform-primary-button'];
  return (
    <div
      className={`${styles.platform} ${compositions[layout.designStyleId]}`}
      data-design-root
      data-family="platform"
      data-layout-style={layout.designStyleId}
      data-navigation={layout.navigation}
      data-composition={layout.composition}
    >
      <WorkspaceNavigation element={elements['platform-navigation']} selection={selection} />
      <main className={styles.main} data-design-main>
        <section className={styles.introduction}>
          <SelectableElement element={header} {...selection}>
            <h1>{header.text.heading}</h1>
            <p>
              <PreviewText text={header.text.description} width="200px" />
            </p>
          </SelectableElement>
          <DesignAction className={styles.primaryAction} element={button} {...selection}>
            <Plus size={13} />
            {button.text.label}
          </DesignAction>
        </section>
        <Collections
          element={elements['platform-content']}
          sampleContent={template.sampleContent}
          selection={selection}
        />
        <RecentActivity
          element={elements['platform-activity']}
          sampleContent={template.sampleContent}
          selection={selection}
        />
      </main>
    </div>
  );
}
