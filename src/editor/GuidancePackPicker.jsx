/** Lists development guidance with upstream credit and license links for adapted community packs. */
import { Check, Plus, ShieldCheck, Sparkles } from 'lucide-react';
import { guidancePacks } from '../guidance/guidancePacks';
import styles from './DesignPanel.module.css';

export default function GuidancePackPicker({ templateId, selectedPackIds, onTogglePack }) {
  const applicablePacks = guidancePacks.filter((pack) =>
    pack.compatibleTemplateIds.includes(templateId),
  );
  return (
    <section className={styles.section} aria-labelledby="guidance-heading">
      <div className={styles.sectionTitle}>
        <h2 id="guidance-heading">Guidance packs</h2>
        <Sparkles size={13} />
      </div>
      <p className={styles.guidanceIntro}>Add instructions to your Markdown brief.</p>
      <div className={styles.corePack}>
        <ShieldCheck size={17} />
        <div>
          <strong>Core guidance</strong>
          <p>Consistency, accessibility, and your exact design choices.</p>
        </div>
        <span>Included</span>
      </div>
      <div className={styles.packList}>
        {applicablePacks.map((pack) => {
          const selected = selectedPackIds.includes(pack.id);
          return (
            <div key={pack.id} className={styles.packItem}>
              <button
                type="button"
                role="checkbox"
                aria-label={pack.name}
                aria-checked={selected}
                className={`${styles.pack} ${selected ? styles.packSelected : ''}`}
                onClick={() => onTogglePack(pack.id)}
              >
                <span className={styles.packCheckbox}>
                  {selected ? <Check size={11} /> : <Plus size={11} />}
                </span>
                <span>
                  <strong>{pack.name}</strong>
                  <small>{pack.description}</small>
                </span>
              </button>
              {pack.source && (
                <p className={styles.packSource}>
                  Adapted from{' '}
                  <a href={pack.source.sourceUrl} target="_blank" rel="noreferrer">
                    {pack.source.title}
                  </a>
                  {' by '}
                  {pack.source.author}
                  {' · '}
                  <a
                    href={import.meta.env.BASE_URL + pack.source.localLicenseFile}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {pack.source.licenseName}
                  </a>
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div className={styles.guidanceNote}>
        <span className={styles.noteSymbol}>.md</span>
        <p>
          Selected guidance and source notices are included in the file. Adapted packs do not
          install external skills.
        </p>
      </div>
    </section>
  );
}
