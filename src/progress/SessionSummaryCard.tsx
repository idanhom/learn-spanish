/**
 * The session summary (MOT-20, MOT-04, MOT-02, S29): one line of counts and one of the tasks done, named, any new
 * can-do progress,
 * a line for each step toward the learner's moment (S27), then one next step by name. Celebrations come after the fact and name the task; with celebrations switched off
 * (MOT-26) the same facts show without the flourish. The weekly log keeps every summary (`#/me/log`).
 */
import { events, units, unitById } from '../app/state';
import { course } from '../content';
import { t } from '../copy';
import { gameLayer } from '../habits/game';
import { findMoment, momentPath, momentStepsChanged } from '../habits/moments';
import { currentVisions } from '../habits/onboarding';
import { sessionSummary } from './summary';

function countPart(kind: string, n: number, vars: Record<string, number> = {}): string {
  return t(`summary.part_${kind}${n === 1 ? '_one' : ''}`, { n, ...vars });
}

export function SessionSummaryCard({ session, answered, next }: { session: string; answered: number; next?: string | undefined }) {
  const s = sessionSummary(units.value ?? [], events.value, session);
  const celebrate = gameLayer.value.celebrations;
  // S29: one line of counts, each part only when it is not zero; the weekly log keeps the full record.
  const counts = [
    answered > 0 && countPart('answers', answered),
    s && s.newItems > 0 && countPart('new', s.newItems),
    s && s.reviews > 0 && countPart('reviews', s.reviews, { first: s.firstTry }),
  ].filter((x): x is string => typeof x === 'string');
  // S27: a can-do that moved up this session and is a step toward the learner's moment gets one more line.
  const moment = findMoment(course.moments, currentVisions(events.value)[0]?.moment);
  const toward = moment && s ? momentStepsChanged(moment, s.candos) : [];
  const path = moment && toward.length ? momentPath(moment, units.value ?? [], events.value) : undefined;
  const stepTitle = (unit: string | undefined, activity: string, kind: string) =>
    unitById(unit)?.activities.find((a) => a.id === activity)?.title_en ?? t(`session.names.${kind}`);
  return (
    <div class="summary">
      {counts.length > 0 && <p>{t('summary.counts', { parts: counts.join(', ') })}</p>}
      {s && s.steps.length > 0 && <p>{t('summary.done_steps', { steps: s.steps.map((x) => stepTitle(x.unit, x.activity, x.kind)).join(', ') })}</p>}
      {s?.candos.map((c) => (
        <p key={c.cando.id} class={celebrate ? 'celebrate' : undefined}>
          {celebrate && gameLayer.value.stamps && c.status === 'achieved' && <span class="stamp" aria-hidden="true">★ </span>}
          {t(c.status === 'achieved' ? 'summary.cando_achieved' : 'summary.cando_first', { cando: c.cando.you_en })}
        </p>
      ))}
      {path && toward.map(({ step, status }) => (
        <p key={`m-${step.cando}`}>
          {t(status === 'achieved' ? 'summary.moment_done' : 'summary.moment_first', { step: step.text_en, done: path.done, total: path.total })}
        </p>
      ))}
      {next && <p>{t('summary.next', { title: next })}</p>}
    </div>
  );
}
