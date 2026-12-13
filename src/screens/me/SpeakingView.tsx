/**
 * `#/me/speaking` (SPE-17, MOT-21, MTH-16): recordings by task type, then and now (the first kept recording against
 * the latest), each played loudness-matched; pinned ones stay until unpinned, the rest are deleted 30 days after
 * they were made. No score, no share button for a single recording (MOT-23). Below, the personal script with
 * "Hear it" through a local voice (SPE-02).
 */
import { useEffect, useState } from 'preact/hooks';
import { events, store } from '../../app/state';
import { t } from '../../copy';
import { playRecording, primePlayback } from '../../recorder/compare';
import { deletesOn, thenAndNow, type ThenAndNow } from '../../recorder/retention';
import { listRecordings, recordingsVersion, setPinned } from '../../recorder/storage';
import type { Recording } from '../../store/db';
import { HearIt } from '../../voices/HearIt';
import { MeView } from './BackToMe';

const dayOf = (ts: number) => new Date(ts).toISOString().slice(0, 10);

function Take({ rec, label }: { rec: Recording; label: string }) {
  const del = deletesOn(rec);
  return (
    <div class="take">
      <button type="button" class="btn btn-small" onClick={() => { primePlayback(); void playRecording(rec); }}>
        {t('speaking.play', { label, day: dayOf(rec.created) })}
      </button>
      {rec.pinned ? (
        <button type="button" class="btn btn-small btn-quiet" onClick={() => { const s = store.value; if (s) void setPinned(s, rec.id, false); }}>
          {t('recorder.unpin')}
        </button>
      ) : (
        del !== null && <span class="note">{t('speaking.deletes_on', { day: dayOf(del) })}</span>
      )}
    </div>
  );
}

export function SpeakingView() {
  const [recs, setRecs] = useState<Recording[] | null>(null);
  const version = recordingsVersion.value;
  useEffect(() => {
    const s = store.value;
    if (s) void listRecordings(s).then(setRecs);
  }, [version]);
  const byId = new Map((recs ?? []).map((r) => [r.id, r]));
  const pairs: ThenAndNow[] = recs ? thenAndNow(recs) : [];
  const script = new Map<string, string>();
  for (const e of events.value) if (e.type === 'kit') script.set(e.question, e.text);

  return (
    <MeView title={t('progress.views.speaking')}>
      <p class="muted">{t('speaking.help')}</p>
      {recs === null && <p aria-busy="true">{t('app.loading')}</p>}
      {recs !== null && !pairs.length && <p>{t('speaking.none')}</p>}
      <ul class="plain-list">
        {pairs.map((p) => (
          <li key={p.task} class="card">
            <h2 class="h-small">{t(`speaking.tasks.${p.task}`)}</h2>
            <p class="muted">{t('speaking.count', { n: p.count })}</p>
            <Take rec={byId.get(p.first.id) as Recording} label={t('speaking.then')} />
            {p.latest && <Take rec={byId.get(p.latest.id) as Recording} label={t('speaking.now')} />}
          </li>
        ))}
      </ul>
      <h2>{t('speaking.script_title')}</h2>
      {!script.size && <p class="muted">{t('speaking.script_none')}</p>}
      <ul class="plain-list">
        {[...script].map(([q, text]) => (
          <li key={q} class="script-line">
            <span lang="es-MX">{text}</span> <HearIt text={text} />
          </li>
        ))}
      </ul>
    </MeView>
  );
}
