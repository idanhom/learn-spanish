/**
 * The record button of a speak item or a personal-kit answer (SPE-15 to SPE-17, mechanics "speak"): tap to start,
 * tap to stop; the take stops on its own at 30 seconds with a note, and no timer is shown. The take is stored on
 * the device only, pinned when it is a baseline or the first of its task type. With no microphone, or when
 * permission is refused, it falls back to "Say it aloud, then hear the model" and "I said it" (unrecorded).
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { clock, store } from '../app/state';
import { t } from '../copy';
import { newId } from '../core/ids';
import type { RecorderProps } from '../exercises/hooks';
import type { Recording } from '../store/db';
import { micSupported, startCapture, type Capture } from './capture';
import { pinReason, taskType } from './retention';
import { listRecordings, saveRecording } from './storage';

type State = 'idle' | 'starting' | 'recording' | 'saving' | 'fallback';

export function Recorder({ item, itemId, task: taskOverride, onRecorded, maxMs }: RecorderProps) {
  const [state, setState] = useState<State>(micSupported() ? 'idle' : 'fallback');
  const [denied, setDenied] = useState(false);
  const cap = useRef<Capture | null>(null);
  useEffect(() => () => void cap.current?.stop(), []);

  const finish = async (c: Capture) => {
    if (cap.current !== c) return;
    cap.current = null;
    setState('saving');
    const take = await c.stop();
    const s = store.value;
    if (!s || take.blob.size === 0) {
      onRecorded({ mic: true, durMs: take.durMs, track: take.track, capped: take.capped });
      return;
    }
    const task = taskOverride ?? taskType(item);
    const pin = pinReason(item, task, await listRecordings(s));
    const rec: Recording = {
      id: newId(), created: clock.now(), pinned: pin !== null, blob: take.blob, mime: take.mime, task, durMs: take.durMs,
      ...(itemId ?? item?.id ? { item: (itemId ?? item?.id) as string } : {}),
      ...(pin ? { pin } : {}), ...(take.level ? { voicedDb: take.level.voicedDb } : {}),
    };
    const saved = await saveRecording(s, rec);
    onRecorded({
      mic: true, durMs: take.durMs, track: take.track, capped: take.capped,
      ...(saved ? { recording: rec.id } : {}), ...(saved && pin ? { pin } : {}),
    });
  };

  const start = async () => {
    setState('starting');
    const r = await startCapture(maxMs);
    if (!r.ok) {
      setDenied(r.error === 'denied');
      setState('fallback');
      return;
    }
    cap.current = r.capture;
    r.capture.onCapped(() => void finish(r.capture));
    setState('recording');
  };

  if (state === 'fallback') {
    return (
      <div class="recorder">
        {denied && <p class="note">{t('recorder.denied')}</p>}
        <p>{t('speak.say_aloud')}</p>
        <button type="button" class="btn btn-primary" onClick={() => onRecorded({ mic: false })}>
          {t('speak.said_it')}
        </button>
      </div>
    );
  }
  return (
    <div class="recorder">
      {state === 'recording' ? (
        <>
          <p role="status" class="rec-live">
            <span class="rec-dot" aria-hidden="true" /> {t('recorder.recording')}
          </p>
          <button type="button" class="btn btn-primary" onClick={() => cap.current && void finish(cap.current)}>
            {t('recorder.stop')}
          </button>
        </>
      ) : (
        <>
          <p>{t('recorder.intro')}</p>
          <button type="button" class="btn btn-primary" disabled={state !== 'idle'} onClick={() => void start()}>
            {t('recorder.record')}
          </button>
        </>
      )}
    </div>
  );
}
