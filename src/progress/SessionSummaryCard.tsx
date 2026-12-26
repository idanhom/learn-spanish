/**
 * The session summary (MOT-20, MOT-04, MOT-02, S29): one line of counts and one of the tasks done, named, any new
 * can-do progress,
 * each marked when it is a step toward the learner's moments, with one count line when a step is done (S31), then one next step by name. Celebrations come after the fact and name the task; with celebrations switched off
 * (MOT-26) the same facts show without the flourish. The weekly log keeps every summary (`#/me/log`).
 */
import { clock, events, units, unitById } from '../app/state';
import { course } from '../content';
import { t } from '../copy';
import { gameLayer } from '../habits/game';
import { momentTags, visionMoments } from '../habits/moments';
import { currentPath } from '../habits/MomentsCard';
import { currentVisions } from '../habits/onboarding';
import { wordsThatStayed } from '../learner/stayed';
import { weekStart } from '../planner/welcome';
import { sessionSummary } from './summary';

/** Step kinds with a name of their own in `session.names` (copy.test checks each resolves). */
export const STEP_NAMES = new Set(['echo', 'review', 'reencounter', 'probe', 'check', 'listening', 'carriers', 'episode', 'grammar', 'dialogue']);

function countPart(kind: string, n: number, vars: Record<string, number> = {}): string {
  return t(`summary.part_${kind}${n === 1 ? '_one' : ''}`, { n, ...vars });
}

/** The next lesson as the close names it (S71): `when` is "Tomorrow" or "On Thursday" when it does not open today. */
export interface NextLine { title: string; goal?: string | undefined; when?: string | undefined; /** The rest of the lesson left part-way (S74) */ rest?: boolean }

export function SessionSummaryCard({ session, answered, next }: { session: string; answered: number; next?: NextLine | undefined }) {
  const s = sessionSummary(units.value ?? [], events.value, session);
  // S76: at the first close of a week, what last week showed; with fewer than 10 such words it says nothing.
  const day = events.value.find((e) => e.type === 'session_start' && e.id === session)?.day;
  const week = day && weekStart(day);
  const firstClose = week !== undefined && !events.value.some((e) => e.type === 'session_end' && e.completed && e.session !== session && e.day >= week);
  const last = firstClose ? wordsThatStayed(events.value, clock.now(), -1) : null;
  const stayed = last?.shown ? last : null;
  const celebrate = gameLayer.value.celebrations;
  // S29: one line of counts, each part only when it is not zero; the weekly log keeps the full record.
  const counts = [
    answered > 0 && countPart('answers', answered),
    s && s.newItems > 0 && countPart('new', s.newItems),
    s && s.earlier > 0 && countPart('reviews', s.earlier, { first: s.earlierFirst }),
  ].filter((x): x is string => typeof x === 'string');
  // S31: a can-do that moved up and is a step toward the learner's moments says so on its own line, never a second
  // line that repeats it; when one became done, one count line follows.
  const visions = currentVisions(events.value);
  const picked = visionMoments(visions, course.moments, units.value ?? []);
  const tags = s ? momentTags(picked, s.candos) : new Map<string, number>();
  const several = picked.length > 1;
  const tag = (id: string) => {
    const n = tags.get(id);
    if (!n) return '';
    return t(!several ? 'summary.moment_step' : n > 1 ? 'summary.moment_step_shared' : 'summary.moment_step_one_of', { n });
  };
  const stepDone = s?.candos.some((c) => c.status === 'achieved' && tags.has(c.cando.id)) ?? false;
  const path = stepDone ? currentPath(visions) : null;
  // A unit activity or a scene by its title; a step met again (an episode, a grammar point, a conversation) by its kind.
  const stepTitle = (unit: string | undefined, activity: string, kind: string) => {
    const u = unitById(unit);
    return u?.activities.find((a) => a.id === activity)?.title_en ?? u?.play?.scenes.find((x) => x.id === activity)?.title_en
      ?? t(`session.names.${STEP_NAMES.has(kind) ? kind : 'reencounter'}`);
  };
  return (
    <div class="summary">
      {counts.length > 0 && <p>{t('summary.counts', { parts: counts.join(', ') })}</p>}
      {s && s.steps.length > 0 && <p>{t('summary.done_steps', { steps: s.steps.map((x) => stepTitle(x.unit, x.activity, x.kind)).join(', ') }).replace(/([?!])\.$/, '$1')}</p>}
      {s?.candos.map((c) => (
        <p key={c.cando.id} class={celebrate ? 'celebrate' : undefined}>
          {celebrate && gameLayer.value.stamps && c.status === 'achieved' && <span class="stamp" aria-hidden="true">★ </span>}
          {t(c.status === 'achieved' ? 'summary.cando_achieved' : 'summary.cando_first', { cando: c.cando.you_en })}
          {tags.has(c.cando.id) && <span class="muted"> {tag(c.cando.id)}</span>}
        </p>
      ))}
      {path && <p>{t(several ? 'summary.moment_count' : 'summary.moment_count_one', { done: path.done, total: path.total })}</p>}
      {stayed && <p>{t('summary.stayed', { right: stayed.right, asked: stayed.asked })}</p>}
      {next && (
        <p class="summary-next">
          {next.rest ? t('summary.next_rest', { title: next.title }) : next.when ? t('summary.next_when', { when: next.when, title: next.title }) : t('summary.next', { title: next.title })}
          {next.goal && <span class="muted">{next.goal}</span>}
        </p>
      )}
    </div>
  );
}
