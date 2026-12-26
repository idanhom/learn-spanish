/**
 * Import a backup (ARC-12): check the format, schema and hash, show the counts of items and reviews and the date
 * range, then merge with this device or replace its data. The pre-import log is kept for 7 days and "Undo the
 * import" puts it back in one tap.
 */
import { useEffect, useState } from 'preact/hooks';
import { clock, events, projection, store } from '../app/state';
import { t } from '../copy';
import { applyImport, applyUndo } from './apply';
import { summarize, type ImportMode, type ImportSummary } from './import';
import { decodeBackup, type BackupData, type DecodeError } from './payload';

type State =
  | { kind: 'checking' }
  | { kind: 'bad'; error: DecodeError }
  | { kind: 'ready'; data: BackupData; summary: ImportSummary }
  | { kind: 'busy' }
  | { kind: 'done'; added: number; recordings: number; undone?: boolean };

const ERROR_KEY: Record<DecodeError, string> = { format: 'backup.bad_format', hash: 'backup.bad_hash', newer: 'backup.newer', corrupt: 'backup.bad_format' };

export function ImportPanel({ payload, onFinished }: { payload: string; onFinished?: () => void }) {
  const [state, setState] = useState<State>({ kind: 'checking' });
  useEffect(() => {
    let live = true;
    setState({ kind: 'checking' });
    void decodeBackup(payload).then((r) => {
      if (!live) return;
      setState(r.ok ? { kind: 'ready', data: r.data, summary: summarize(r.data) } : { kind: 'bad', error: r.error });
    });
    return () => {
      live = false;
    };
  }, [payload]);

  const run = async (mode: ImportMode) => {
    const s = store.value;
    if (state.kind !== 'ready' || !s) return;
    setState({ kind: 'busy' });
    const r = await applyImport(s, projection.value, state.data, mode, clock.now());
    events.value = r.events;
    setState({ kind: 'done', added: r.added, recordings: r.recordings });
    onFinished?.();
  };
  const undo = async () => {
    const s = store.value;
    if (!s) return;
    const back = await applyUndo(s, projection.value, clock.now());
    if (back) events.value = back;
    setState({ kind: 'done', added: 0, recordings: 0, undone: true });
  };

  if (state.kind === 'checking' || state.kind === 'busy') return <p aria-busy="true">{t('backup.checking')}</p>;
  if (state.kind === 'bad') return <p class="banner banner-bad" role="alert">{t(ERROR_KEY[state.error])}</p>;
  if (state.kind === 'done') {
    return (
      <div class="card" role="status">
        <p>{state.undone ? t('backup.undone') : t('backup.imported', { n: state.added, r: state.recordings })}</p>
        {!state.undone && (
          <button type="button" class="btn" onClick={() => void undo()}>
            {t('backup.undo')}
          </button>
        )}
        <p>
          <a class="link-tap" href="#/today">{t('backup.to_today')}</a>
        </p>
      </div>
    );
  }
  const s = state.summary;
  return (
    <div class="card import-ready">
      <p>
        {s.from && s.to ? t('backup.summary', { items: s.items, reviews: s.reviews, from: s.from, to: s.to }) : t('backup.summary_empty')}
      </p>
      {s.recordings > 0 && <p class="muted">{t('backup.summary_recordings', { n: s.recordings })}</p>}
      <div class="btn-row">
        <button type="button" class="btn btn-primary" onClick={() => void run('merge')}>
          {t('backup.merge')}
        </button>
        <button type="button" class="btn" onClick={() => void run('replace')}>
          {t('backup.replace')}
        </button>
      </div>
      <p class="muted">{t('backup.undo_help')}</p>
    </div>
  );
}
