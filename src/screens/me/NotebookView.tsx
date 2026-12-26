/**
 * `#/practice/notebook` (ASM-21, APP-21): every corrected error with its category, wrong and corrected form, source and
 * date, and how its fix card went. "It was a typo" removes an entry and its card (`error_delete`). The learner can add
 * a correction from a tutor or their own; it becomes a fix card due within 24 hours like the app's entries.
 */
import { useState } from 'preact/hooks';
import { append, events } from '../../app/state';
import { t } from '../../copy';
import { ERROR_CATEGORIES, categoryCounts, notebook } from '../../progress/notebook';
import type { ErrorEntry } from '../../store/events';
import { MeView } from './BackToMe';

function AddEntry() {
  const [wrong, setWrong] = useState('');
  const [corrected, setCorrected] = useState('');
  const [category, setCategory] = useState<string>('other');
  const [source, setSource] = useState<ErrorEntry['source']>('tutor');
  const [saved, setSaved] = useState(false);
  const ready = wrong.trim() && corrected.trim();
  const save = async () => {
    if (!ready) return;
    await append({ type: 'error', category, wrong: wrong.trim(), corrected: corrected.trim(), source, ref: 'notebook' });
    setWrong('');
    setCorrected('');
    setSaved(true);
  };
  return (
    <details class="card">
      <summary>{t('notebook.add')}</summary>
      <p class="field">
        <label for="nb-wrong">{t('notebook.wrong')}</label>
        <input id="nb-wrong" class="text-input" lang="es-MX" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck={false} value={wrong} onInput={(e) => { setWrong((e.target as HTMLInputElement).value); setSaved(false); }} />
      </p>
      <p class="field">
        <label for="nb-right">{t('notebook.corrected')}</label>
        <input id="nb-right" class="text-input" lang="es-MX" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck={false} value={corrected} onInput={(e) => setCorrected((e.target as HTMLInputElement).value)} />
      </p>
      <p class="field">
        <label for="nb-cat">{t('notebook.category')}</label>
        <select id="nb-cat" class="text-input" value={category} onChange={(e) => setCategory((e.target as HTMLSelectElement).value)}>
          {ERROR_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {t(`notebook.categories.${c}`)}
            </option>
          ))}
        </select>
      </p>
      <div class="btn-row" role="group" aria-label={t('notebook.source')}>
        {(['tutor', 'self'] as const).map((s) => (
          <button key={s} type="button" class="btn btn-small" aria-pressed={source === s} onClick={() => setSource(s)}>
            {t(`notebook.sources.${s}`)}
          </button>
        ))}
      </div>
      <button type="button" class="btn btn-primary" disabled={!ready} onClick={() => void save()}>
        {t('notebook.save')}
      </button>
      {saved && <p role="status" class="fb-note">{t('notebook.saved')}</p>}
    </details>
  );
}

export function NotebookView() {
  const entries = notebook(events.value);
  const remove = (id: string) => void append({ type: 'error_delete', error: id });
  return (
    <MeView title={t('progress.views.notebook')} back="practice">
      <p class="muted">{t('notebook.help')}</p>
      <AddEntry />
      {!entries.length && <p>{t('notebook.empty')}</p>}
      {entries.length > 0 && (
        <p class="muted">{categoryCounts(entries).map(([c, n]) => t('notebook.count', { category: t(`notebook.categories.${c}`), n })).join(', ')}</p>
      )}
      <ul class="plain-list">
        {entries.map((e) => (
          <li key={e.error.id} class="card notebook-entry">
            <p class="label-tag">
              {t(`notebook.categories.${e.error.category}`)} · {t(`notebook.sources.${e.error.source}`)} · {e.error.day}
            </p>
            <p>
              <s lang="es-MX">{e.error.wrong}</s> <span aria-hidden="true">→</span> <strong lang="es-MX">{e.error.corrected}</strong>
            </p>
            <p class="muted">{e.reviews ? t(e.lastCorrect ? 'notebook.fixed_last' : 'notebook.again_last', { n: e.reviews }) : t('notebook.due_soon')}</p>
            <button type="button" class="btn btn-small btn-quiet" onClick={() => remove(e.error.id)}>
              {t('notebook.typo')}
            </button>
          </li>
        ))}
      </ul>
    </MeView>
  );
}
