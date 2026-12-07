/** Composes public-page recipes while preserving the same five editable regions. */
import { ArrowRight, ArrowUpRight, ShoppingBag } from 'lucide-react';
import SelectableElement from '../../preview/SelectableElement';
import DesignAction from '../../preview/DesignAction';
import PreviewText from '../../preview/PreviewText';
import Skeleton from '../../preview/Skeleton';
import styles from './PageDesignPreview.module.css';
import landing from './LandingDesigns.module.css';
import storefront from './StorefrontDesigns.module.css';
import portfolio from './PortfolioDesigns.module.css';
import editorial from './EditorialDesigns.module.css';

const familyStyles = { landing, storefront, portfolio, editorial };

function SiteNavigation({ element, family, selection }) {
  return (
    <header className={styles.navigation} data-design-navigation>
      <SelectableElement element={element} {...selection} className={styles.navigationBody}>
        <strong>{element.text.brand}</strong>
        <nav aria-label="Sample site navigation">
          {[1, 2, 3].map((index) => (
            <span key={index}>{element.text[`item${index}`]}</span>
          ))}
        </nav>
        {family === 'storefront' && <ShoppingBag size={18} aria-hidden="true" />}
      </SelectableElement>
    </header>
  );
}

function Introduction({ heading, action, selection }) {
  return (
    <section className={styles.introduction} data-page-region="introduction">
      <SelectableElement element={heading} {...selection} className={styles.heading}>
        <h1>{heading.text.heading}</h1>
        <p>
          <PreviewText text={heading.text.description} width="75%" />
        </p>
      </SelectableElement>
      <DesignAction
        element={action}
        {...selection}
        className={styles.action}
        contentClassName={styles.actionBody}
      >
        <span>{action.text.label}</span>
        <ArrowRight size={14} aria-hidden="true" />
      </DesignAction>
    </section>
  );
}

function ProductPanel() {
  return (
    <div
      className={styles.productPanel}
      data-page-region="product"
      data-design-surface
      aria-hidden="true"
    >
      <div className={styles.productToolbar}>
        <i />
        <i />
        <i />
        <span />
      </div>
      <div className={styles.productWorkspace}>
        <div className={styles.productIndex}>
          <Skeleton />
          <Skeleton width="70%" />
          <Skeleton width="80%" />
        </div>
        <div className={styles.productCanvas}>
          <Skeleton width="45%" />
          <Skeleton width="70%" />
          <div className={styles.productChart}>
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className={styles.productTiles}>
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}

function ContentCard({ item, title, family, index }) {
  return (
    <article className={styles.card} data-design-surface data-page-item={index + 1}>
      {family !== 'landing' && (
        <div className={styles.artwork} data-page-region="artwork" aria-hidden="true">
          <Skeleton image />
        </div>
      )}
      <div className={styles.cardBody}>
        <small>
          <span className={styles.itemNumber} aria-hidden="true">
            0{index + 1}
          </span>
          <PreviewText text={item.caption} width="28%" />
        </small>
        <h3>
          {title}
          {family === 'portfolio' && <ArrowUpRight size={15} aria-hidden="true" />}
        </h3>
        <p>
          <PreviewText text={item.detail} width="70%" />
        </p>
      </div>
    </article>
  );
}

function ContentCollection({ element, items, family, selection }) {
  return (
    <SelectableElement element={element} {...selection} className={styles.content}>
      <h2 data-page-region="collection-heading">{element.text.heading}</h2>
      <div className={styles.cards} data-page-region="cards">
        {items.map((item, index) => (
          <ContentCard
            key={index}
            {...{ item, index, family }}
            title={element.text[`item${index + 1}`]}
          />
        ))}
      </div>
    </SelectableElement>
  );
}

function SiteFooter({ element, selection }) {
  return (
    <SelectableElement element={element} {...selection} className={styles.footer}>
      <strong>{element.text.brand}</strong>
      <span>
        <PreviewText text={element.text.caption} width="100px" />
      </span>
    </SelectableElement>
  );
}

export default function PageDesignPreview({ design, selectedElementId, onElementSelect }) {
  const { template, elements, layout } = design;
  const family = template.id;
  const selection = { selectedElementId, onElementSelect };
  const element = (part) => elements[`${family}-${part}`];
  return (
    <div
      className={`${styles.page} ${familyStyles[family][layout.designStyleId]}`}
      data-design-root
      data-family={family}
      data-layout-style={layout.designStyleId}
      data-navigation={layout.navigation}
      data-composition={layout.composition}
    >
      <SiteNavigation element={element('navigation')} {...{ family, selection }} />
      <main className={styles.main} data-design-main>
        <Introduction
          heading={element('heading')}
          action={element('primary-button')}
          selection={selection}
        />
        {family === 'landing' && <ProductPanel />}
        <ContentCollection
          element={element('content')}
          items={template.sampleContent.items}
          {...{ family, selection }}
        />
      </main>
      <SiteFooter element={element('footer')} selection={selection} />
    </div>
  );
}
