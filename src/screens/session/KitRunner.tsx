/**
 * The personal kit of a `personal` step (MTH-16): each question not yet answered, with its audio and English, then
 * `frame_es` with the blank as an inline field. The learner types the personal part; a `kit` event keeps it in the
 * personal script (a personal entry, backed up only on request). Then "Hear it" speaks the typed answer with a local
 * voice (SPE-02), and the learner records the full answer (SPE-15 to SPE-17; a `production` event, no score).
 */
import { useEffect, useState } from 'preact/hooks';
import { PlayButton } from '../../audio/PlayButton';
import type { SessionRun } from '../../app/session';
import { t } from '../../copy';
import type { Unit } from '../../content/types';
import { comparer, recorder, type RecordedTake } from '../../exercises/hooks';
import { SpanishField } from '../../exercises/SpanishField';
import { SpanishText } from '../../ui/SpanishText';
import { HearIt } from '../../voices/HearIt';

export function KitRunner({ kit, unit, run, onDone }: { kit: Unit['personal_kit']; unit: Unit | undefined; run: SessionRun; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [value, setValue] = useState('');
  const [saved, setSaved] = useState(false);
  const [take, setTake] = useState<RecordedTake | null>(null);
  const q = kit[i];
  useEffect(() => {
    if (!q) onDone();
  }, [q]);
  if (!q) return null;
  const Recorder = recorder.value;
  const Comparer = comparer.value;
  const [before = '', after = ''] = q.frame_es.split('___');
  const full = `${before}${value.trim()}${after}`;
  const save = async () => {
    if (!value.trim() || saved) return;
    await run.write({ type: 'kit', question: q.id, text: full });
    setSaved(true);
  };
  const recorded = (tk: RecordedTake) => {
    setTake(tk);
    void run.write({
      type: 'production', item: q.id, mode: 'spoken', self: null, rehearsal: false, free: true, mic: tk.mic,
      ...(tk.recording ? { recording: tk.recording } : {}), ...(tk.durMs ? { durMs: tk.durMs } : {}), ...(tk.track ? { track: tk.track } : {}),
    });
  };
  const next = () => {
    setI(i + 1);
    setValue('');
    setSaved(false);
    setTake(null);
  };
  return (
    <div class="card kit">
      <SpanishText text={q.question_es} unit={unit} onLookup={run.lookup(q.id)} />
      <PlayButton text={q.question_es} autoPlay={1} />
      <p class="meaning">{q.en}</p>
      <p class="muted">{t('speak.kit_frame')}</p>
      <SpanishField
        value={value}
        onInput={setValue}
        onSubmit={() => void save()}
        label={t('exercise.answer_label')}
        disabled={saved}
        before={<SpanishText text={before} inline />}
        after={<SpanishText text={after} inline />}
      />
      {saved && (
        <div class="kit-saved">
          <p class="fb-note" role="status">{t('speak.kit_saved')}</p>
          <HearIt text={full} />
          {Recorder && !take && (
            <>
              <p class="muted">{t('recorder.kit_prompt')}</p>
              <Recorder item={null} itemId={q.id} model={null} onRecorded={recorded} />
            </>
          )}
          {Comparer && take?.mic && <Comparer take={take} model={null} />}
        </div>
      )}
      <div class="btn-row">
        {!saved ? (
          <button type="button" class="btn btn-primary" disabled={!value.trim()} onClick={() => void save()}>
            {t('exercise.check')}
          </button>
        ) : (
          <button type="button" class="btn btn-primary" onClick={next}>
            {t('common.next')}
          </button>
        )}
        {!saved && (
          <button type="button" class="btn btn-quiet" onClick={next}>
            {t('session.skip')}
          </button>
        )}
      </div>
    </div>
  );
}
