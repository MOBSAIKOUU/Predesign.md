/** Renders a fixed web-platform workspace with editable navigation, introduction, collection cards, and activity labels. */
import {
  ArrowRight,
  Bell,
  ChevronDown,
  Ellipsis,
  Layers,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import SelectableElement from '../../preview/SelectableElement';
import Skeleton from '../../preview/Skeleton';
import PreviewText from '../../preview/PreviewText';
import styles from './PlatformPreview.module.css';
import PlatformDesignPreview from './PlatformDesignPreview';

const collectionKeys = ['card1', 'card2', 'card3'];

export default function PlatformPreview({ design, selectedElementId, onElementSelect }) {
  if (design.layout) {
    return (
      <PlatformDesignPreview
        design={design}
        selectedElementId={selectedElementId}
        onElementSelect={onElementSelect}
      />
    );
  }
  const { elements } = design;
  const navigation = elements['platform-navigation'];
  const header = elements['platform-header'];
  const button = elements['platform-primary-button'];
  const content = elements['platform-content'];
  const activity = elements['platform-activity'];
  const selection = { selectedElementId, onElementSelect };

  return (
    <div className={styles.platform}>
      <SelectableElement element={navigation} {...selection} className={styles.navigation}>
        <strong className={styles.brand}>
          <Layers size={22} />
          {navigation.text.brand}
        </strong>
        <nav aria-label="Sample platform navigation">
          <span>{navigation.text.item1}</span>
          <span className={styles.active}>{navigation.text.item2}</span>
          <span>{navigation.text.item3}</span>
        </nav>
        <div className={styles.navigationTools}>
          <Search size={15} />
          <Bell size={15} />
          <span className={styles.avatar}>U</span>
        </div>
      </SelectableElement>

      <main className={styles.main}>
        <SelectableElement element={header} {...selection} className={styles.introduction}>
          <span className={styles.eyebrow}>
            <Skeleton width="100px" />
          </span>
          <h1>{header.text.heading}</h1>
          <p>
            <PreviewText text={header.text.description} width="180px" />
          </p>
          <SelectableElement element={button} {...selection} className={styles.primaryButton}>
            <Plus size={13} />
            {button.text.label}
          </SelectableElement>
          <div className={styles.introDecoration} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </SelectableElement>

        <div className={styles.columns}>
          <SelectableElement element={content} {...selection} className={styles.collectionSection}>
            <div className={styles.sectionHeading}>
              <h2>
                {content.text.heading}
                <span>3</span>
              </h2>
              <span>
                Last updated <ChevronDown size={10} />
              </span>
            </div>
            <div className={styles.collectionGrid}>
              {collectionKeys.map((key, index) => (
                <article className={styles.collectionCard} key={key}>
                  <div className={styles.artwork} aria-hidden="true">
                    <Skeleton image />
                  </div>
                  <div className={styles.cardDetails}>
                    <small>
                      <PreviewText
                        text={design.template.sampleContent.collectionCategories[index]}
                        width="45px"
                      />
                      <Ellipsis size={12} />
                    </small>
                    <h3>{content.text[key]}</h3>
                    <p>
                      <Skeleton width="75%" />
                    </p>
                    <div>
                      <span>
                        <Layers size={10} />
                        {design.template.sampleContent.collectionCounts[index]}
                      </span>
                      <ArrowRight size={13} />
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className={styles.collectionFooter}>
              <span>3 collections</span>
              <Sparkles size={13} />
            </div>
          </SelectableElement>

          <SelectableElement element={activity} {...selection} className={styles.activity}>
            <h2>{activity.text.heading}</h2>
            <p>
              <PreviewText text={activity.text.description} width="85%" />
            </p>
            {design.template.sampleContent.activity.map((label, index) => (
              <div className={styles.activityItem} key={index}>
                <span className={styles.activityAvatar}>{index + 1}</span>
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
            <span className={styles.activityLink}>
              See all activity <ArrowRight size={11} />
            </span>
          </SelectableElement>
        </div>
      </main>
      <footer className={styles.footer}>
        <Skeleton width="90px" />
        <span>Help ↗</span>
      </footer>
    </div>
  );
}
