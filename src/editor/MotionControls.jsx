/** Chooses and replays an entrance effect in the preview. */
import { Play, Refresh, Stop } from 'tonticons-react';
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
        <span>Preview only</span>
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
      {reducedMotion ? (
        <p className={styles.description} role="status">
          Reduced motion is enabled on your device.
        </p>
      ) : (
        <p className={styles.description}>
          {effect === 'off' ? 'Content appears immediately.' : effectiveMotion.description}
        </p>
      )}
      {effectiveMotion.enabled && (
        <div className={styles.playback}>
          <button
            type="button"
            aria-label="Replay preview motion"
            disabled={reducedMotion}
            onClick={onReplay}
          >
            <Refresh variant="glass" size={16} aria-hidden="true" />
            Replay
          </button>
          <button
            type="button"
            aria-label={paused ? 'Resume preview motion' : 'Pause preview motion'}
            aria-pressed={paused}
            disabled={reducedMotion || !active}
            onClick={onTogglePaused}
          >
            {paused ? (
              <Play variant="glass" size={16} aria-hidden="true" />
            ) : (
              <Stop variant="glass" size={16} aria-hidden="true" />
            )}
            {paused ? 'Resume' : 'Pause'}
          </button>
        </div>
      )}
    </div>
  );
}
