/** Composes fixed, inert layout examples with one visible title and semantic placeholder shapes. */
import styles from './StyleSkeleton.module.css';

function Lines({ count = 3 }) {
  return (
    <div className={styles.lines}>
      {Array.from({ length: count }, (_, index) => (
        <span key={index} />
      ))}
    </div>
  );
}

function Surface({ type = 'notes' }) {
  return (
    <div className={styles.surface} data-surface={type} data-motion-region aria-hidden="true">
      {type === 'media' ? (
        <div className={styles.artwork}>
          <span />
          <span />
          <span />
        </div>
      ) : type === 'chart' ? (
        <div className={styles.chart}>
          {[33, 52, 44, 68, 62, 82, 76, 94].map((height) => (
            <span key={height} style={{ '--bar-height': height + '%' }} />
          ))}
        </div>
      ) : type === 'rows' ? (
        <div className={styles.rows}>
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row}>
              <i />
              <i />
              <i />
            </div>
          ))}
        </div>
      ) : (
        <>
          <span className={styles.detailMark} />
          <Lines count={type === 'stat' ? 1 : 3} />
        </>
      )}
    </div>
  );
}

function Navigation() {
  return (
    <div className={styles.navigation} data-motion-region aria-hidden="true">
      <span className={styles.mark} />
      <div className={styles.links}>
        <span />
        <span />
        <span />
      </div>
      <span className={styles.utility} />
    </div>
  );
}

function Heading({ title }) {
  return (
    <div className={styles.heading} data-motion-region>
      <span className={styles.eyebrow} aria-hidden="true" />
      <h2>{title}</h2>
      <div className={styles.headingDetails} aria-hidden="true">
        <Lines count={2} />
        <div className={styles.actions}>
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}

function Landing({ title, styleId }) {
  return (
    <>
      <div className={styles.lead}>
        <Heading title={title} />
        <Surface type={styleId === 'utilitarian' ? 'rows' : 'media'} />
      </div>
      <div className={styles.support}>
        <Surface />
        <Surface />
        <Surface />
      </div>
    </>
  );
}

function Dashboard({ title }) {
  return (
    <>
      <Heading title={title} />
      <div className={styles.board}>
        <Surface type="chart" />
        <div className={styles.metrics}>
          <Surface type="stat" />
          <Surface type="stat" />
        </div>
        <Surface type="rows" />
      </div>
    </>
  );
}

function Platform({ title }) {
  return (
    <>
      <Heading title={title} />
      <div className={styles.collection}>
        <Surface type="rows" />
        <Surface type="media" />
        <Surface />
      </div>
    </>
  );
}

function Mobile({ title }) {
  return (
    <>
      <Heading title={title} />
      <div className={styles.mobileContent}>
        <Surface type="media" />
        <Surface type="rows" />
      </div>
      <div className={styles.dock} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </>
  );
}

function Storefront({ title }) {
  return (
    <>
      <div className={styles.lead}>
        <Heading title={title} />
        <Surface type="media" />
      </div>
      <div className={styles.support}>
        <Surface type="media" />
        <Surface type="media" />
        <Surface type="media" />
      </div>
    </>
  );
}

function Portfolio({ title }) {
  return (
    <>
      <Heading title={title} />
      <div className={styles.portfolio}>
        <Surface type="media" />
        <Surface type="media" />
      </div>
    </>
  );
}

function Editorial({ title }) {
  return (
    <>
      <Heading title={title} />
      <div className={styles.editorial}>
        <Surface type="media" />
        <div className={styles.stories}>
          <Surface />
          <Surface />
        </div>
      </div>
    </>
  );
}

const skeletons = {
  landing: Landing,
  dashboard: Dashboard,
  platform: Platform,
  mobile: Mobile,
  storefront: Storefront,
  portfolio: Portfolio,
  editorial: Editorial,
};

export default function StyleSkeleton({
  layoutId,
  layout,
  styleId,
  cornerShape = 'rounded',
  title,
}) {
  const Content = skeletons[layoutId];
  return (
    <div
      className={styles.skeleton}
      data-preview-layout={layoutId}
      data-design-style={styleId}
      data-corner-shape={cornerShape}
      style={{ width: layout.width, height: layout.height }}
    >
      <Navigation />
      <div className={styles.body}>
        <Content title={title} styleId={styleId} />
      </div>
    </div>
  );
}
