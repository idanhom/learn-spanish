/**
 * dictation, dictado (LIS-19, SYL-26): audio of `text_es` with no text, unlimited replays, slow-down outside checks.
 * The learner types what they hear; `alignDictation` classes each word. All ok or accent: Good. Only accent,
 * spelling or boundary: Hard. A missing, wrong or extra word: the positions are marked without the words and the
 * learner retries; then the full transcript with each class (Again). Boundary errors are named apart from
 * spelling and accent. `linking` adds a note on linked words. No card.
 */
import { useState } from 'preact/hooks';
import { alignDictation, type DictationResult } from '../../checker/dictation';
import { t } from '../../copy';
import { Foot } from '../../ui/Foot';
import type { DictationItem } from '../../content/types';
import type { RendererProps } from '../api';
import { SpanishField } from '../SpanishField';
import { Stimulus } from '../Stimulus';

function Marks({ r }: { r: DictationResult }) {
  return (
    <ol class="marks">
      {r.words.map((w, i) => {
        const ok = w.cls !== 'missing' && w.cls !== 'wrong';
        return (
          <li key={i} class={ok ? 'mark-ok' : 'mark-bad'}>
            <span aria-hidden="true">{ok ? '✓' : '✗'}</span>
            <span class="visually-hidden">{t(ok ? 'dictation.slot_ok' : 'dictation.slot_bad', { n: i + 1 })}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Classes({ r }: { r: DictationResult }) {
  return (
    <>
      <ul class="dict-words">
        {r.words.map((w, i) => (
          <li key={i}>
            <span lang="es-MX">{w.target}</span>
            {w.cls !== 'ok' && <span class="muted"> ({t(`dictation.classes.${w.cls}`)}{w.typed ? `: ${w.typed}` : ''})</span>}
          </li>
        ))}
      </ul>
      {r.extra.length > 0 && <p class="fb-note">{t('dictation.extra', { words: r.extra.join(', ') })}</p>}
    </>
  );
}

export function Dictation({ api }: RendererProps) {
  const item = api.trial.item as DictationItem;
  const [value, setValue] = useState('');
  const [attempt, setAttempt] = useState<1 | 2>(1);
  const [done, setDone] = useState(false);
  const linking = item.linking ? [t('dictation.linking')] : [];

  const finish = (r: DictationResult | null, attempts: 1 | 2, skip = false) => {
    const rating = skip || !r || r.retry ? 1 : attempts === 2 ? Math.min(r.rating, 2) : r.rating;
    api.say({
      type: rating > 1 ? 'correct' : 'model', transcript: true, spanish: item.text_es, audio: item.text_es, notes: linking, explain: item.explain_en,
      detail: r && (r.extra.length || r.words.some((w) => w.cls !== 'ok')) ? <Classes r={r} /> : undefined,
    });
    api.settle({
      rating: rating as 1 | 2 | 3, attempts, hinted: false, check: skip ? 'skip' : r?.retry ? 'wrong' : r && r.boundaries ? 'boundary' : 'aligned',
      answer: skip ? undefined : value, spelling: r ? [...r.spelling, ...(r.boundaries ? ['boundary'] : [])] : undefined, captions: false, typed: !skip,
    });
    setDone(true);
  };

  const submit = () => {
    if (done || !value.trim()) return;
    const r = alignDictation(item.text_es, value, api.env.lexicon ?? undefined);
    if (r.retry && attempt === 1) {
      const message = api.env.style === 'brief' ? t('feedback.brief.prompts.generic') : t('dictation.marked');
      api.feedback({ tone: 'prompt', message, detail: <Marks r={r} />, retry: true });
      setAttempt(2);
      return;
    }
    finish(r, attempt);
  };

  return (
    <div class="item item-dictation">
      <Stimulus api={api} text={item.text_es} hidden answered={done} autoPlay />
      <SpanishField value={value} onInput={setValue} onSubmit={submit} label={t('exercise.answer_label')} disabled={done} />
      {!done && (
        <>
          <Foot>
            <button type="button" class="btn btn-primary" disabled={!value.trim()} onClick={submit}>
              {t('exercise.check')}
            </button>
          </Foot>
          <div class="btn-row">
            <button type="button" class="btn btn-quiet" onClick={() => finish(null, attempt, true)}>
              {t('common.show_me')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
