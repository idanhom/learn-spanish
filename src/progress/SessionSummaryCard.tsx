/**
 * The session summary (MOT-20, MOT-04, MOT-02): what the learner did, named by task, and any new can-do progress,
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

export function SessionSummaryCard({ session, answered, next }: { session: string; answered: number; next?: string | undefined }) {
  const s = sessionSummary(units.value ?? [], events.value, session);
  const celebrate = gameLayer.value.celebrations;
  // S27: a can-do that moved up this session and is a step toward the learner's moment gets one more line.
  const moment = findMoment(course.moments, currentVisions(events.value)[0]?.moment);
  const toward = moment && s ? momentStepsChanged(moment, s.candos) : [];
  const path = moment && toward.length ? momentPath(moment, units.value ?? [], events.value) : undefined;
  const stepTitle = (unit: string | undefined, activity: string, kind: string) =>
    unitById(unit)?.activities.find((a) => a.id === activity)?.title_en ?? t(`session.names.${kind}`);
  return (
    <div class="summary">
      <p>{t('session.answered', { n: answered })}</p>
      {s && s.newItems > 0 && <p>{t('summary.new_items', { n: s.newItems })}</p>}
      {s && s.reviews > 0 && <p>{t('summary.reviews', { n: s.reviews, first: s.firstTry })}</p>}
      {s && s.spoken > 0 && <p>{t('summary.spoken', { n: s.spoken })}</p>}
      {s && s.steps.length > 0 && (
        <>
          <p class="muted">{t('summary.steps')}</p>
          <ul class="plain-list">
            {s.steps.map((x, i) => (
              <li key={i}>{stepTitle(x.unit, x.activity, x.kind)}</li>
            ))}
          </ul>
        </>
      )}
      {s?.candos.map((c) => (
        <p key={c.cando.id} class={celebrate ? 'celebrate' : undefined}>
          {celebrate && gameLayer.value.stamps && c.status === 'achieved' && <span class="stamp" aria-hidden="true">★ </span>}
          {t(c.status === 'achieved' ? 'summary.cando_achieved' : 'summary.cando_first', { cando: c.cando.text_en })}
        </p>
      ))}
      {path && toward.map(({ step, status }) => (
        <p key={`m-${step.cando}`}>
          {t(status === 'achieved' ? 'summary.moment_done' : 'summary.moment_first', { step: step.text_en, done: path.done, total: path.total })}
        </p>
      ))}
      {next && <p>{t('summary.next', { title: next })}</p>}
      <p class="muted">{t('summary.log_note')}</p>
    </div>
  );
}
