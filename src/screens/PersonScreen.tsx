/**
 * `#/person/<UNIT>`: "Practise with a person" (SPK-22, SPK-27, ASM-24; mechanics "Mission and prep pack"). The pack
 * of a unit that ends a block of five: what to get done, the phrases to use, a model introduction said three times
 * (about 60, 45 and 30 seconds, each take's length shown afterwards, never a countdown), the questions with audio,
 * a card to show the partner, a recorded retelling right after, and the partner's ratings as one `conversation`
 * event. Everything here is self-reported: it opens nothing and verifies no can-do (ASM-25).
 */
import { useState } from 'preact/hooks';
import { PlayButton } from '../audio/PlayButton';
import { preview } from '../app/preview';
import { append, events, lexicon, units } from '../app/state';
import { LEARNER_NAME_DEFAULT } from '../config';
import { t } from '../copy';
import { learnerName } from '../dialogue';
import { comparer, recorder, type RecordedTake } from '../exercises/hooks';
import { COMPREHENSIBILITY_MAX, conversationEvent, INTRO_TARGETS_S, lengthParts, packOpen, packsLogged, PERSON_TAKE_MAX_MS, RETELL_TARGET_S, type Ratings } from '../person/pack';
import { unitProgress } from '../planner';
import type { Step } from '../store/events';
import { SpanishText } from '../ui/SpanishText';

const lengthText = (ms: number): string => {
  const { minutes, seconds } = lengthParts(ms);
  if (minutes > 0) return t('person.len_min', { m: minutes, s: seconds });
  return seconds === 1 ? t('person.len_s_one') : t('person.len_s', { s: seconds });
};

/** One recorded take with its aim in words, and its length once it is done. */
function Take({ id, task, aim, label }: { id: string; task: string; aim: number; label: string }) {
  const [take, setTake] = useState<RecordedTake | null>(null);
  const Recorder = recorder.value;
  const Comparer = comparer.value;
  // Each take is spoken output of the learner's own (no score): it counts in the speaking time under Me.
  const recorded = (tk: RecordedTake) => {
    setTake(tk);
    void append({
      type: 'production', item: id, mode: 'spoken', self: null, rehearsal: true, free: true, mic: tk.mic,
      ...(tk.recording ? { recording: tk.recording } : {}), ...(tk.durMs ? { durMs: tk.durMs } : {}), ...(tk.track ? { track: tk.track } : {}),
    });
  };
  return (
    <div class="person-take" data-take={id}>
      <h3>{label}</h3>
      {!take && Recorder && <Recorder item={null} itemId={id} task={task} model={null} maxMs={PERSON_TAKE_MAX_MS} onRecorded={recorded} />}
      {take && (
        <>
          <p role="status" class="fb-note">
            {take.durMs ? t('person.took', { len: lengthText(take.durMs), aim }) : t('person.said')}
          </p>
          {take.capped && <p class="note">{t('person.capped')}</p>}
          {Comparer && take.mic && <Comparer take={{ ...take, capped: false }} model={null} label={t('person.hear_take')} />}
          <button type="button" class="btn btn-small btn-quiet" onClick={() => setTake(null)}>
            {t('person.again')}
          </button>
        </>
      )}
    </div>
  );
}

const SCALE = Array.from({ length: COMPREHENSIBILITY_MAX }, (_, i) => i + 1);

function RatingsForm({ unit }: { unit: string }) {
  const [r, setR] = useState<Ratings>({ minutes: '', partner: 'in_person', taskDone: null, comprehensibility: null, switches: null });
  const [switches, setSwitches] = useState('');
  const [saved, setSaved] = useState(false);
  const set = (over: Partial<Ratings>) => {
    setR({ ...r, ...over });
    setSaved(false);
  };
  const sw = switches.trim() === '' ? null : Number(switches);
  const event = conversationEvent(unit, { ...r, switches: sw });
  const save = async () => {
    if (!event) return;
    await append(event);
    setR({ minutes: '', partner: r.partner, taskDone: null, comprehensibility: null, switches: null });
    setSwitches('');
    setSaved(true);
  };
  const logged = packsLogged(events.value, unit);
  const pick = <T,>(value: T, current: T, text: string, on: () => void) => (
    <button key={text} type="button" class="btn btn-small" aria-pressed={value === current} onClick={on}>
      {text}
    </button>
  );
  return (
    <div class="card person-log">
      <h2>{t('person.log_title')}</h2>
      <p>{t('person.log_lead')}</p>
      <p class="field">
        <label for="person-minutes">{t('person.minutes_label')}</label>
        <input id="person-minutes" class="text-input" type="number" inputMode="numeric" min={1} max={600} value={r.minutes}
          onInput={(e) => set({ minutes: (e.target as HTMLInputElement).value })} />
      </p>
      <fieldset>
        <legend>{t('person.partner_label')}</legend>
        <div class="btn-row">
          {pick('in_person', r.partner, t('person.partner.in_person'), () => set({ partner: 'in_person' }))}
          {pick('remote', r.partner, t('person.partner.remote'), () => set({ partner: 'remote' }))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t('person.task_label')}</legend>
        <div class="btn-row">
          {pick(true, r.taskDone, t('person.yes'), () => set({ taskDone: true }))}
          {pick(false, r.taskDone, t('person.not_yet'), () => set({ taskDone: false }))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t('person.comp_label')}</legend>
        <div class="btn-row person-scale">
          {SCALE.map((n) => pick(n, r.comprehensibility, String(n), () => set({ comprehensibility: n })))}
        </div>
      </fieldset>
      <p class="field">
        <label for="person-switches">{t('person.switches_label')}</label>
        <input id="person-switches" class="text-input" type="number" inputMode="numeric" min={0} max={99} value={switches}
          onInput={(e) => { setSwitches((e.target as HTMLInputElement).value); setSaved(false); }} />
      </p>
      <button type="button" class="btn btn-primary" disabled={!event} onClick={() => void save()}>
        {t('person.save')}
      </button>
      {saved && <p role="status" class="fb-note">{t('person.saved')}</p>}
      {logged > 0 && <p class="muted">{t(logged === 1 ? 'person.logged_one' : 'person.logged', { n: logged })}</p>}
    </div>
  );
}

export function PersonScreen({ id }: { id: string }) {
  const us = units.value;
  if (!us) return <p aria-busy="true">{t('today.loading')}</p>;
  const unit = us.find((u) => u.id === id);
  const pack = unit?.prep_pack;
  const back = (
    <p>
      <a class="link-tap" href={unit ? `#/unit/${unit.id}` : '#/path'}>{t('person.back')}</a>
    </p>
  );
  if (!unit || !pack) return <section>{back}<p>{t('unit.not_found')}</p></section>;
  const steps = events.value.filter((e): e is Step => e.type === 'step');
  if (!packOpen(unit, unitProgress(us, steps).get(unit.id), preview.value)) {
    return (
      <section class="person">
        {back}
        <h1>{t('person.title')}</h1>
        <p>{t('person.locked')}</p>
      </section>
    );
  }
  const name = learnerName(events.value) ?? LEARNER_NAME_DEFAULT;
  const index = lexicon.value;
  const candos = unit.cando.filter((c) => pack.cando.includes(c.id));
  const chunks = pack.chunks.flatMap((cid) => {
    const lx = index?.lexeme(cid);
    return lx ? [lx] : [];
  });

  return (
    <section class="person">
      {back}
      <h1>{t('person.title')}</h1>
      <p>{t('person.lead')}</p>

      <div class="card">
        <h2>{t('person.goals_title')}</h2>
        <ul class="candos">
          {candos.map((c) => <li key={c.id}>{c.you_en}</li>)}
        </ul>
      </div>

      <div class="card">
        <h2>{t('person.chunks_title')}</h2>
        <p>{t('person.chunks_lead')}</p>
        <ul class="person-chunks">
          {chunks.map((lx) => (
            <li key={lx.id}>
              <span lang="es-MX" class="es">{lx.es}</span> <PlayButton text={lx.es} compact quiet />
              <span class="meaning"> {lx.gloss_en}</span>
            </li>
          ))}
        </ul>
      </div>

      <div class="card person-intro">
        <h2>{t('person.intro_title')}</h2>
        <p>{t('person.intro_lead')}</p>
        <SpanishText text={pack.self_intro_es} unit={unit} name={name} />
        <PlayButton text={pack.self_intro_es} quiet />
        <p class="note">{t('person.intro_how')}</p>
        {INTRO_TARGETS_S.map((s, i) => (
          <Take key={s} id={`${unit.id}.person.intro.${i + 1}`} task="person-intro" aim={s} label={t('person.intro_take', { n: i + 1, s })} />
        ))}
      </div>

      <div class="card">
        <h2>{t('person.questions_title')}</h2>
        <p>{t('person.questions_lead')}</p>
        <ol class="person-questions">
          {pack.questions_es.map((q) => (
            <li key={q}>
              <SpanishText text={q} unit={unit} inline /> <PlayButton text={q} compact quiet />
            </li>
          ))}
        </ol>
      </div>

      <div class="card person-card">
        <h2>{t('person.card_title')}</h2>
        <blockquote>{pack.partner_card_en}</blockquote>
      </div>

      <div class="card">
        <h2>{t('person.after_title')}</h2>
        <p>{pack.debrief_en}</p>
        <Take id={`${unit.id}.person.retell`} task="person-retell" aim={RETELL_TARGET_S} label={t('person.retell_take', { s: RETELL_TARGET_S })} />
      </div>

      <RatingsForm unit={unit.id} />
    </section>
  );
}
