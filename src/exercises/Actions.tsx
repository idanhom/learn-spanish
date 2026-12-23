/**
 * Feedback buttons (mechanics "The trial loop"): Next (primary, focused when feedback shows); Why? opens
 * `explain_en`; "My answer is right" after a typed answer graded wrong (an override to Good, kept as an
 * answer-key issue); "Too easy" after a correct answer (an override to Easy, the only source of Easy, MEM-06).
 */
import { useEffect, useRef } from 'preact/hooks';
import { t } from '../copy';
import { Foot } from '../ui/Foot';

export interface ActionsProps {
  onNext: () => void;
  onWhy?: (() => void) | undefined;
  onRight?: (() => void) | undefined;
  onEasy?: (() => void) | undefined;
  note?: string | null | undefined;
  busy: boolean;
}

export function Actions(p: ActionsProps) {
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    next.current?.focus();
  }, []);
  return (
    <div class="actions">
      {p.note && <p class="fb-note">{p.note}</p>}
      {(p.onWhy || p.onRight || p.onEasy) && (
        <div class="btn-row">
          {p.onWhy && (
            <button type="button" class="btn" onClick={p.onWhy}>
              {t('common.why')}
            </button>
          )}
          {p.onRight && (
            <button type="button" class="btn btn-quiet" onClick={p.onRight}>
              {t('common.my_answer_is_right')}
            </button>
          )}
          {p.onEasy && (
            <button type="button" class="btn btn-quiet" onClick={p.onEasy}>
              {t('common.too_easy')}
            </button>
          )}
        </div>
      )}
      <Foot>
        <button ref={next} type="button" class="btn btn-primary" disabled={p.busy} onClick={p.onNext}>
          {t('common.next')}
        </button>
      </Foot>
    </div>
  );
}
