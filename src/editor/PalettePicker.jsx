/** Shows all color presets together in one compact browser and derives the selected preset from the six current system colors. */
import { useId, useState } from 'react';
import { Check, ChevronDown } from 'tonticons-react';
import { colorPalettes } from '../design/colorPalettes';
import styles from './PalettePicker.module.css';

function PaletteSwatches({ colors }) {
  return (
    <span className={styles.swatches} aria-hidden="true">
      {Object.values(colors).map((color, index) => (
        <span key={index} style={{ backgroundColor: color }} />
      ))}
    </span>
  );
}

export default function PalettePicker({ direction, systemStyles, onPaletteChange }) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const selected = colorPalettes.find((palette) =>
    Object.entries(palette.colors).every(
      ([key, color]) => systemStyles[key].toLowerCase() === color,
    ),
  );
  const isDefault = Object.entries(direction.colors).every(
    ([key, color]) => systemStyles[key].toLowerCase() === color,
  );
  const currentColors = Object.fromEntries(
    Object.keys(colorPalettes[0].colors).map((key) => [key, systemStyles[key]]),
  );

  return (
    <div className={styles.picker}>
      <button
        type="button"
        className={styles.browse}
        aria-label="Browse palettes"
        aria-expanded={expanded}
        aria-controls={listId}
        onClick={() => setExpanded(!expanded)}
      >
        <PaletteSwatches colors={currentColors} />
        <span>
          {isDefault ? direction.label + ' default' : (selected?.name ?? 'Custom colors')}
        </span>
        <ChevronDown variant="glass" size={12} aria-hidden="true" />
      </button>
      <div id={listId} hidden={!expanded} className={styles.grid} aria-label="Color palettes">
        {colorPalettes.map((palette) => (
          <button
            key={palette.id}
            type="button"
            className={styles.option}
            aria-label={'Use ' + palette.name + ' palette'}
            aria-pressed={selected?.id === palette.id}
            onClick={() => onPaletteChange(palette.id)}
          >
            <PaletteSwatches colors={palette.colors} />
            <span>
              {palette.name}
              {selected?.id === palette.id && (
                <Check variant="glass" size={11} aria-hidden="true" />
              )}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
