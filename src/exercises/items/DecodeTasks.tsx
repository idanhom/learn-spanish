/**
 * The tap tasks of decode (LIS-17): a word-count stepper from 1 to 15, an unbroken letter string with tappable
 * gaps for word boundaries, and word chips with tappable gaps for the linked pair. Taps only, no drag (ARC-28);
 * each gap is at least 24 by 24 px and the letters wrap, so nothing scrolls sideways at 320 px.
 */
import { useState } from 'preact/hooks';
import { t } from '../../copy';
import { Foot } from '../../ui/Foot';
import type { DecodeItem } from '../../content/types';
import { boundariesCorrect, boundaryTask, countCorrect, linkingGap, words } from '../grading';

export interface TaskProps {
  item: DecodeItem;
  /** Resets the selection between attempts */
  attempt: number;
  disabled: boolean;
  onAnswer: (correct: boolean, answer: string) => void;
}

export function CountWords({ item, disabled, onAnswer }: TaskProps) {
  const [n, setN] = useState(1);
  return (
    <div class="stepper">
      <div class="btn-row">
        <button type="button" class="btn key" aria-label={t('decode.fewer')} disabled={disabled || n <= 1} onClick={() => setN(n - 1)}>
          {'−'}
        </button>
        <output class="stepper-value" aria-live="polite">
          {n}
        </output>
        <button type="button" class="btn key" aria-label={t('decode.more')} disabled={disabled || n >= 15} onClick={() => setN(n + 1)}>
          {'+'}
        </button>
      </div>
      {!disabled && <Foot>
        <button type="button" class="btn btn-primary" disabled={disabled} onClick={() => onAnswer(countCorrect(item, n), String(n))}>
          {t('exercise.check')}
        </button>
      </Foot>}
    </div>
  );
}

export function MarkBoundaries({ item, attempt, disabled, onAnswer }: TaskProps) {
  const { letters } = boundaryTask(item);
  const [gaps, setGaps] = useState<Set<number>>(new Set());
  const [seen, setSeen] = useState(attempt);
  if (seen !== attempt) {
    setSeen(attempt);
    setGaps(new Set());
  }
  const toggle = (i: number) => {
    const next = new Set(gaps);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setGaps(next);
  };
  const text = letters.map((l, i) => (gaps.has(i) ? `${l} ` : l)).join('').trim();
  return (
    <div>
      <p class="letters" lang="es-MX">
        {letters.map((l, i) => (
          <span key={i} class="letter-wrap">
            <span class="letter">{l}</span>
            {i < letters.length - 1 && (
              <button type="button" class={`gap${gaps.has(i) ? ' gap-on' : ''}`} aria-pressed={gaps.has(i)} disabled={disabled}
                aria-label={t('decode.gap', { before: letters.slice(0, i + 1).join('') })} onClick={() => toggle(i)} />
            )}
          </span>
        ))}
      </p>
      {!disabled && <Foot>
        <button type="button" class="btn btn-primary" disabled={disabled} onClick={() => onAnswer(boundariesCorrect(item, gaps), text)}>
          {t('exercise.check')}
        </button>
      </Foot>}
    </div>
  );
}

export function SpotLinking({ item, attempt, disabled, onAnswer }: TaskProps) {
  const ws = words(item.text_es);
  const [gap, setGap] = useState<number | null>(null);
  const [seen, setSeen] = useState(attempt);
  if (seen !== attempt) {
    setSeen(attempt);
    setGap(null);
  }
  return (
    <div>
      <p class="chips" lang="es-MX">
        {ws.map((w, i) => (
          <span key={i} class="letter-wrap">
            <span class="chip">{w}</span>
            {i < ws.length - 1 && (
              <button type="button" class={`gap${gap === i ? ' gap-on' : ''}`} aria-pressed={gap === i} disabled={disabled}
                aria-label={t('decode.gap', { before: w })} onClick={() => setGap(gap === i ? null : i)} />
            )}
          </span>
        ))}
      </p>
      {!disabled && <Foot>
        <button type="button" class="btn btn-primary" disabled={disabled || gap === null}
          onClick={() => gap !== null && onAnswer(gap === linkingGap(item), `${ws[gap] ?? ''} ${ws[gap + 1] ?? ''}`)}>
          {t('exercise.check')}
        </button>
      </Foot>}
    </div>
  );
}
