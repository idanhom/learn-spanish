/**
 * `#/practice/log` (MOT-20, ASM-25, MOT-21): the weekly progress log, newest week first: active days against the target,
 * each session's summary, can-dos reached that week, and logged missions, conversations and outside input, all
 * labelled self-reported. Compared only with the learner's own past.
 */
import { events, units } from '../../app/state';
import { t } from '../../copy';
import { weeklyLog, type SessionSummary } from '../../progress/summary';
import { MeView } from './BackToMe';

function SessionLine({ s }: { s: SessionSummary }) {
  return (
    <li>
      {/* "Reviews" here is what the close calls so: earlier words that came back. An answer in a lesson or a scene is none. */}
      {t('log.session', { day: s.day, minutes: s.minutes, reviews: s.earlier, steps: s.steps.length, words: s.newItems })}
      {!s.completed && <span class="muted"> {t('log.left_early')}</span>}
    </li>
  );
}

export function LogView() {
  const weeks = weeklyLog(units.value ?? [], events.value);
  return (
    <MeView title={t('progress.views.log')} back="practice">
      {!weeks.length && <p>{t('log.empty')}</p>}
      {weeks.map((w) => (
        <section key={w.week} class="card week">
          <h2 class="h-small">{t('log.week_of', { day: w.week })}</h2>
          <p>{t('log.active', { n: w.activeDays, target: w.target })}</p>
          {w.candos.length > 0 && (
            <ul class="plain-list">
              {w.candos.map((c) => (
                <li key={`${c.view.cando.id}${c.kind}`}>
                  <strong>{t(`progress.cando_${c.kind}`)}</strong> {c.view.cando.you_en}
                </li>
              ))}
            </ul>
          )}
          {w.sessions.length > 0 && <ul class="plain-list">{w.sessions.map((s) => <SessionLine key={s.session} s={s} />)}</ul>}
          {[...w.missions, ...w.conversations, ...w.inputs].length > 0 && (
            <>
              <p class="label-tag">{t('log.self_reported')}</p>
              <ul class="plain-list">
                {w.missions.map((m) => <li key={m.id}>{t('log.mission', { minutes: m.minutes, outcome: m.outcome })}{m.partner === 'solo' ? ` ${t('log.rehearsal')}` : ''}</li>)}
                {w.conversations.map((c) => <li key={c.id}>{t('log.conversation', { minutes: c.minutes })}</li>)}
                {w.inputs.map((i) => <li key={i.id}>{t('log.input', { minutes: i.minutes, kind: t(`progress.input_kinds.${i.kind}`) })}</li>)}
              </ul>
            </>
          )}
        </section>
      ))}
    </MeView>
  );
}
