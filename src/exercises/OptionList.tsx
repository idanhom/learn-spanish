/**
 * Tap options (choice, structured input, prequestion, recognition, contrast, sound match). Keys 1 to 4 pick an
 * option while it is unanswered (ARC-28); focus goes to the first option when the trial renders. After answering,
 * the right option and the picked one are marked with words and an icon, never colour alone. Spanish options get
 * `lang="es-MX"` and a play button each, except deliberate error options (never voiced).
 */
import { useEffect, useRef } from 'preact/hooks';
import { PlayButton } from '../audio/PlayButton';
import { t } from '../copy';

export interface OptionListProps {
  options: readonly string[];
  onPick: (i: number) => void;
  /** Picked index once answered */
  picked?: number | null | undefined;
  /** Right index, shown once answered */
  answer?: number | undefined;
  spanish?: boolean | undefined;
  /** Clip text per option, or undefined for none */
  audio?: ((i: number) => string | undefined) | undefined;
  /** Indexes labelled "not natural Spanish" after answering */
  errors?: readonly number[] | undefined;
  disabled?: boolean | undefined;
  rate?: 1 | 0.85 | 0.75 | undefined;
  /** Options shown as numbers only (sound match: the text is the answer) */
  labels?: readonly string[] | undefined;
  /** Play button label per option ("Sound 1") */
  playLabel?: ((i: number) => string) | undefined;
}

export function OptionList(p: OptionListProps) {
  const first = useRef<HTMLButtonElement>(null);
  const answered = p.picked !== undefined && p.picked !== null;
  useEffect(() => {
    first.current?.focus();
  }, []);
  useEffect(() => {
    if (answered || p.disabled) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'INPUT') return;
      if (Number.isInteger(n) && n >= 1 && n <= Math.min(4, p.options.length)) {
        e.preventDefault();
        p.onPick(n - 1);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [answered, p.disabled, p.options.length]);

  return (
    <ol class="options" aria-label={t('exercise.options')}>
      {p.options.map((o, i) => {
        const right = answered && i === p.answer;
        const wrong = answered && i === p.picked && i !== p.answer;
        const clip = p.audio?.(i);
        return (
          <li key={i} class={`option${right ? ' is-right' : ''}${wrong ? ' is-wrong' : ''}`}>
            <button
              ref={i === 0 ? first : null}
              type="button"
              class="option-btn"
              disabled={answered || p.disabled}
              aria-pressed={answered ? i === p.picked : undefined}
              onClick={() => p.onPick(i)}
            >
              <span class="option-key" aria-hidden="true">{i + 1}</span>
              <span lang={p.spanish && !p.labels ? 'es-MX' : undefined}>{p.labels?.[i] ?? o}</span>
              {right && <span class="option-mark"> {'✓'} {t('feedback.mark_right')}</span>}
              {wrong && <span class="option-mark"> {'✗'} {t('feedback.mark_picked')}</span>}
            </button>
            {answered && p.errors?.includes(i) && <span class="note">{t('content.not_natural')}</span>}
            {clip && <PlayButton text={clip} rate={p.rate} quiet={!p.spanish} label={p.playLabel?.(i)} />}
          </li>
        );
      })}
    </ol>
  );
}
