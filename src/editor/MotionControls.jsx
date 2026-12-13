/** Chooses one exported entrance effect; playback controls affect this preview only. */
import { Pause, Play, RotateCcw } from 'lucide-react';
import { motionProfiles, resolveMotion } from '../motion/motionProfiles';
import useReducedMotion from '../motion/useReducedMotion';
import styles from './MotionControls.module.css';
import fields from './EditorFields.module.css';

export default function MotionControls({
  motion,
  paused,
  active = true,
  onMotionChange,
  onReplay,
  onTogglePaused,
}) {
  const reducedMotion = useReducedMotion();
  const effectiveMotion = resolveMotion(motion);
  const effect = effectiveMotion.enabled ? effectiveMotion.profileId : 'off';

  function changeEffect(event) {
    const value = event.target.value;
    if (value === 'off') onMotionChange('intensity', 'off');
    else onMotionChange('profileId', value);
  }

  return (
    <div className={styles.controls}>
      <div className={styles.heading}>
        <h3>Preview motion</h3>
        <span>Included in .md</span>
      </div>
      <label className={fields.field}>
        <span className={fields.fieldLabel}>Motion effect</span>
        <select value={effect} onChange={changeEffect}>
          <option value="off">Off</option>
          {Object.entries(motionProfiles).map(([id, profile]) => (
            <option key={id} value={id}>
              {profile.label}
            </option>
          ))}
        </select>
      </label>
      <p className={styles.description}>
        {effect === 'off' ? 'Content appears immediately.' : effectiveMotion.description}
      </p>
      {effectiveMotion.enabled && (
        <div className={styles.playback}>
          <button
            type="button"
            aria-label="Replay preview motion"
            disabled={reducedMotion}
            onClick={onReplay}
          >
            <RotateCcw size={16} />
            Replay
          </button>
          <button
            type="button"
            aria-label={paused ? 'Resume preview motion' : 'Pause preview motion'}
            aria-pressed={paused}
            disabled={reducedMotion || !active}
            onClick={onTogglePaused}
          >
            {paused ? <Play size={16} /> : <Pause size={16} />}
            {paused ? 'Resume' : 'Pause'}
          </button>
        </div>
      )}
      {reducedMotion ? (
        <p className={styles.description} role="status">
          Your device prefers reduced motion · preview animations are off
        </p>
      ) : effectiveMotion.enabled ? (
        <p className={styles.description}>
          Plays once on effect changes or Replay · Pause affects this preview only
        </p>
      ) : null}
    </div>
  );
}
