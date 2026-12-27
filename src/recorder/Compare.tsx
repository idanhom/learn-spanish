/**
 * After a recorded take (SPE-17): "Compare" plays the model, then the learner, loudness matched, in one tap. Shows
 * the 30-second note when the take stopped on its own, and the then-and-now notice for a pinned take with its
 * unpin button. No score, no numbers (SPK-18, MTH-17).
 */
import { useState } from 'preact/hooks';
import { store } from '../app/state';
import { t } from '../copy';
import type { CompareProps } from '../exercises/hooks';
import { compare, primePlayback } from './compare';
import { getRecording, setPinned } from './storage';

export function Compare({ take, model, label }: CompareProps) {
  const [busy, setBusy] = useState(false);
  const [pinned, setPinnedState] = useState(take.pin !== undefined);
  const id = take.recording;
  if (!take.mic) return null;

  const run = async () => {
    const s = store.value;
    if (!s || !id) return;
    primePlayback();
    setBusy(true);
    const rec = await getRecording(s, id);
    if (rec) await compare(model, rec);
    setBusy(false);
  };
  const unpin = async () => {
    const s = store.value;
    if (!s || !id) return;
    await setPinned(s, id, false);
    setPinnedState(false);
  };

  return (
    <div class="compare">
      {id && (
        <button type="button" class="btn" disabled={busy} onClick={() => void run()}>
          {label ?? t('recorder.compare')}
        </button>
      )}
      {take.capped && <p class="note">{t('recorder.capped')}</p>}
      {!id && <p class="note">{t('recorder.not_saved')}</p>}
      {id && pinned && (
        <p class="note">
          {t(take.pin === 'baseline' ? 'recorder.pinned_baseline' : 'recorder.pinned_first')}{' '}
          <button type="button" class="btn btn-small btn-quiet" onClick={() => void unpin()}>
            {t('recorder.unpin')}
          </button>
        </p>
      )}
    </div>
  );
}
