/** Renders four public-page layouts with shared editable regions and explicit CSS arrangements for their different content. */
import { ArrowRight, ArrowUpRight, ShoppingBag } from 'lucide-react';
import SelectableElement from '../../preview/SelectableElement';
import Skeleton from '../../preview/Skeleton';
import PreviewText from '../../preview/PreviewText';
import PageDesignPreview from './PageDesignPreview';
import styles from './PagePreview.module.css';

function Artwork({ kind }) {
  return (
    <div className={`${styles.artwork} ${styles[kind] ?? ''}`} aria-hidden="true">
      {kind === 'productSkeleton' ? (
        <>
          <span />
          <span />
          <span />
        </>
      ) : (
        <Skeleton image />
      )}
    </div>
  );
}

export default function PagePreview({ design, selectedElementId, onElementSelect }) {
  if (design.layout) {
    return <PageDesignPreview {...{ design, selectedElementId, onElementSelect }} />;
  }
  const { template, elements } = design;
  const { id, sampleContent } = template;
  const navigation = elements[`${id}-navigation`];
  const heading = elements[`${id}-heading`];
  const button = elements[`${id}-primary-button`];
  const content = elements[`${id}-content`];
  const footer = elements[`${id}-footer`];
  const selection = { selectedElementId, onElementSelect };

  return (
    <div className={`${styles.page} ${styles[id] ?? ''}`}>
      <SelectableElement element={navigation} {...selection} className={styles.navigation}>
        <strong>{navigation.text.brand}</strong>
        <nav aria-label="Sample site navigation">
          <span>{navigation.text.item1}</span>
          <span>{navigation.text.item2}</span>
          <span>{navigation.text.item3}</span>
        </nav>
        {id === 'storefront' && <ShoppingBag size={18} aria-hidden="true" />}
      </SelectableElement>
      <main>
        <div className={styles.hero}>
          <div className={styles.introduction}>
            <SelectableElement element={heading} {...selection} className={styles.heading}>
              <h1>{heading.text.heading}</h1>
              <p>
                <PreviewText text={heading.text.description} width="75%" />
              </p>
            </SelectableElement>
            <SelectableElement element={button} {...selection} className={styles.primaryButton}>
              <span>{button.text.label}</span>
              <ArrowRight size={14} />
            </SelectableElement>
          </div>
          {id === 'landing' && <Artwork kind="productSkeleton" />}
        </div>
        <SelectableElement element={content} {...selection} className={styles.content}>
          <h2>{content.text.heading}</h2>
          <div className={styles.cardGrid}>
            {sampleContent.items.map((item, index) => (
              <article className={styles.card} key={index}>
                {id !== 'landing' && <Artwork kind={id} />}
                <div className={styles.cardBody}>
                  <small>
                    <PreviewText text={item.caption} width="28%" />
                  </small>
                  <h3>
                    {content.text[`item${index + 1}`]}
                    {id === 'portfolio' && <ArrowUpRight size={15} />}
                  </h3>
                  <p>
                    <PreviewText text={item.detail} width="70%" />
                  </p>
                </div>
              </article>
            ))}
          </div>
        </SelectableElement>
      </main>
      <SelectableElement element={footer} {...selection} className={styles.footer}>
        <strong>{footer.text.brand}</strong>
        <span>
          <PreviewText text={footer.text.caption} width="100px" />
        </span>
      </SelectableElement>
    </div>
  );
}
