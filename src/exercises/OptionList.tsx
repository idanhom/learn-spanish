/**
 * Tap options (choice, structured input, prequestion, recognition, contrast, sound match). Keys 1 to 4 pick an
 * option while it is unanswered (ARC-28); focus goes to the first option when the trial renders. After answering,
 * the right option and the picked one are marked with words and an icon, never colour alone. Spanish options get
 * `lang="es-MX"` and a play button each, except deliberate error options (never voiced).
 */
import { useEffect, useRef } from 'preact/hooks';
import { PlayButton } from '../audio/PlayButton';
import { t } from '../copy';

/** The index `onPick` never gives: "I don't know". No option is marked as picked. */
export const UNSURE = -1;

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
  /** Play button label per place on screen ("Sound 1") */
  playLabel?: ((place: number) => string) | undefined;
  /**
   * The order on screen: `order[k]` is the authored index shown in place k (src/exercises/order.ts). Every other
   * prop and `onPick` keep authored indexes; only `labels` and `playLabel` go by place. Without it, authored order.
   */
  order?: readonly number[] | undefined;
  /** "I don't know" under the options: a miss with nothing picked (S45) */
  onUnsure?: (() => void) | undefined;
}

export function OptionList(p: OptionListProps) {
  const first = useRef<HTMLButtonElement>(null);
  const answered = p.picked !== undefined && p.picked !== null;
  const order = p.order && p.order.length === p.options.length ? p.order : p.options.map((_, i) => i);
  useEffect(() => {
    first.current?.focus();
  }, []);
  useEffect(() => {
    if (answered || p.disabled) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'INPUT') return;
      const authored = order[n - 1];
      if (Number.isInteger(n) && n >= 1 && n <= Math.min(4, p.options.length) && authored !== undefined) {
        e.preventDefault();
        p.onPick(authored);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [answered, p.disabled, p.options.length, order.join(',')]);

  const list = (
    <ol class="options" aria-label={t('exercise.options')}>
      {order.map((i, place) => {
        const o = p.options[i] ?? '';
        const right = answered && i === p.answer;
        const wrong = answered && i === p.picked && i !== p.answer;
        const clip = p.audio?.(i);
        return (
          <li key={i} class={`option${right ? ' is-right' : ''}${wrong ? ' is-wrong' : ''}`}>
            <button
              ref={place === 0 ? first : null}
              type="button"
              class="option-btn"
              disabled={answered || p.disabled}
              aria-pressed={answered ? i === p.picked : undefined}
              onClick={() => p.onPick(i)}
            >
              <span class="option-key" aria-hidden="true">{place + 1}</span>
              <span class="option-body">
                <span lang={p.spanish && !p.labels ? 'es-MX' : undefined}>{p.labels?.[place] ?? o}</span>
                {right && <span class="option-mark"> {'✓'} {t('feedback.mark_right')}</span>}
                {wrong && <span class="option-mark"> {'✗'} {t('feedback.mark_picked')}</span>}
              </span>
            </button>
            {answered && p.errors?.includes(i) && <span class="note">{t('content.not_natural')}</span>}
            {clip && <PlayButton text={clip} rate={p.rate} quiet={!p.spanish} label={p.playLabel?.(place)} />}
          </li>
        );
      })}
    </ol>
  );
  if (!p.onUnsure) return list;
  return (
    <>
      {list}
      {!answered && (
        <button type="button" class="btn btn-quiet" disabled={p.disabled} onClick={p.onUnsure}>
          {t('common.dont_know')}
        </button>
      )}
    </>
  );
}
