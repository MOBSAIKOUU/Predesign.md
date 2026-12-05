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
import styles from './PlatformPreview.module.css';

const collections = [
  {
    key: 'card1',
    category: 'IDENTITY',
    count: '12 items',
    style: 'identity',
    detail: 'Logos, colors, and brand assets.',
  },
  {
    key: 'card2',
    category: 'EXPERIENCE',
    count: '8 items',
    style: 'spaces',
    detail: 'Product and interface references.',
  },
  {
    key: 'card3',
    category: 'INSPIRATION',
    count: '16 items',
    style: 'details',
    detail: 'Saved patterns and visual references.',
  },
];

export default function PlatformPreview({ design, selectedElementId, onElementSelect }) {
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
          <span>®</span>
        </strong>
        <nav aria-label="Sample platform navigation">
          <span>{navigation.text.item1}</span>
          <span className={styles.active}>{navigation.text.item2}</span>
          <span>{navigation.text.item3}</span>
        </nav>
        <div className={styles.navigationTools}>
          <Search size={15} />
          <Bell size={15} />
          <span className={styles.avatar}>JD</span>
        </div>
      </SelectableElement>

      <main className={styles.main}>
        <SelectableElement element={header} {...selection} className={styles.introduction}>
          <span className={styles.eyebrow}>YOUR CREATIVE CORNER</span>
          <h1>{header.text.heading}</h1>
          <p>{header.text.description}</p>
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
              {collections.map((collection) => (
                <article className={styles.collectionCard} key={collection.key}>
                  <div
                    className={`${styles.artwork} ${styles[collection.style]}`}
                    aria-hidden="true"
                  >
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className={styles.cardDetails}>
                    <small>
                      {collection.category}
                      <Ellipsis size={12} />
                    </small>
                    <h3>{content.text[collection.key]}</h3>
                    <p>{collection.detail}</p>
                    <div>
                      <span>
                        <Layers size={10} />
                        {collection.count}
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
            <p>{activity.text.description}</p>
            <div className={styles.activityItem}>
              <span className={styles.activityAvatar}>AM</span>
              <div>
                <strong>Alex added 3 new ideas</strong>
                <p>Brand essentials</p>
                <small>12 minutes ago</small>
              </div>
            </div>
            <div className={styles.activityItem}>
              <span className={styles.activityAvatar}>JD</span>
              <div>
                <strong>You started a collection</strong>
                <p>Digital spaces</p>
                <small>2 hours ago</small>
              </div>
            </div>
            <div className={styles.activityItem}>
              <span className={styles.activityAvatar}>LC</span>
              <div>
                <strong>Leah added a reference</strong>
                <p>Small details</p>
                <small>Yesterday</small>
              </div>
            </div>
            <span className={styles.activityLink}>
              See all activity <ArrowRight size={11} />
            </span>
          </SelectableElement>
        </div>
      </main>
      <footer className={styles.footer}>
        <span>Collection workspace</span>
        <span>Help ↗</span>
      </footer>
    </div>
  );
}
