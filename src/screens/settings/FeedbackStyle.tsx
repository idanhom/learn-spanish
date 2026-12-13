/**
 * The feedback style setting (VOI-20): Warm (default) or Brief, as two radio buttons with what each one does, and
 * the line that both carry the same correction (VOI-19). Also reachable in 2 taps from the header's More menu.
 */
import { t } from '../../copy';
import { feedbackStyle, setFeedbackStyle } from '../../exercises/style';
import { FEEDBACK_STYLES } from '../../exercises/voice';

export function FeedbackStyleSetting() {
  const current = feedbackStyle.value;
  return (
    <fieldset>
      <legend>{t('feedback.style.title')}</legend>
      {FEEDBACK_STYLES.map((s) => (
        <label key={s} class="check">
          <input type="radio" name="feedback-style" checked={current === s} onChange={() => setFeedbackStyle(s)} />
          <span>
            <strong>{t(`feedback.style.${s}`)}</strong> {t(`feedback.style.${s}_help`)}
          </span>
        </label>
      ))}
      <p class="muted">{t('feedback.style.same')}</p>
    </fieldset>
  );
}
