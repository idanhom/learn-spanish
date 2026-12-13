/**
 * Progress cards for the Me tab, each its own measure and never one composite score (ASM-14, APP-01, S15, S16):
 * can-dos as first success and achieved (MOT-18), the four skills each from its own scored items with speaking
 * "not measured" in v1 (GRM-24), the met, learning and known counts with the coverage dial, grammar accuracies by
 * format, and the calibration card (VOC-25). No "mastered", no percentage of the course.
 */
import { t } from '../copy';
import type { Unit } from '../content/types';
import { gameLayer } from '../habits/game';
import type { Calibration } from '../learner/calibration';
import type { GrammarAccuracy, SkillEstimate } from '../learner/skills';
import type { ItemState } from '../learner/states';
import type { Skill } from '../store/events';
import type { CandoView } from './candos';

const pct = (x: number) => Math.round(x * 100);

export function CandoList({ views, units }: { views: readonly CandoView[]; units: readonly Unit[] }) {
  if (!views.length) return <p class="muted">{t('progress.candos_none')}</p>;
  const title = (id: string) => units.find((u) => u.id === id)?.title ?? id;
  return (
    <ul class="candos">
      {views.map((v) => (
        <li key={v.cando.id} class={`cando cando-${v.status}`}>
          {v.status === 'achieved' && gameLayer.value.stamps && (
            <span class="stamp" aria-hidden="true">
              ★
            </span>
          )}
          <span class="cando-text">{v.cando.text_en}</span>
          <span class="cando-meta">
            {title(v.unit)}
            {v.status !== 'not_yet' && <strong class="cando-status"> {t(`progress.cando_${v.status}`)}</strong>}
            {v.selfRate && <> {t('progress.self_rate', { n: v.selfRate })}</>}
          </span>
        </li>
      ))}
    </ul>
  );
}

const duration = (s: number) => (s < 120 ? t('progress.seconds', { n: Math.round(s) }) : t('progress.minutes', { n: Math.round(s / 60) }));

export function SkillsCard({ skills, spoken }: { skills: Record<Skill, SkillEstimate>; spoken: { attempts: number; seconds: number } }) {
  const order: Skill[] = ['listening', 'reading', 'writing', 'speaking'];
  return (
    <dl class="measures">
      {order.map((k) => {
        const s = skills[k];
        return (
          <div key={k} class="measure">
            <dt>{t(`progress.skill_${k}`)}</dt>
            <dd>
              {s.retrievability !== null && <span>{t('progress.recall_now', { p: pct(s.retrievability), n: s.cards })}</span>}
              {s.ema !== null && <span>{t('progress.first_try', { p: pct(s.ema), n: s.trials })}</span>}
              {!s.measured && s.retrievability === null && <span class="muted">{t('learner.not_measured')}</span>}
              {k === 'speaking' && <span>{t('progress.spoken', { n: spoken.attempts, time: duration(spoken.seconds) })}</span>}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export function WordsCard({ counts, dial }: { counts: Record<ItemState, number>; dial: { value: number; title: string } | null }) {
  return (
    <div class="words">
      <dl class="measures measures-3">
        {(['met', 'learning', 'known'] as const).map((s) => (
          <div key={s} class="measure">
            <dt>{t(`states.${s}`)}</dt>
            <dd class="big">{counts[s]}</dd>
          </div>
        ))}
      </dl>
      <p class="muted">{t('progress.states_help')}</p>
      {dial && <Dial value={dial.value} label={t('learner.coverage')} title={dial.title} />}
    </div>
  );
}

/** The coverage dial (S16): a half ring with the share as words and a number, never "you know". */
export function Dial({ value, label, title }: { value: number; label: string; title: string }) {
  const p = Math.max(0, Math.min(1, value));
  const len = Math.PI * 40;
  return (
    <figure class="dial">
      <svg viewBox="0 0 100 56" width="140" height="78" aria-hidden="true">
        <path d="M10 50 A40 40 0 0 1 90 50" class="dial-track" />
        <path d="M10 50 A40 40 0 0 1 90 50" class="dial-fill" style={`stroke-dasharray:${len * p} ${len}`} />
      </svg>
      <figcaption>
        <strong>{t('progress.dial_value', { p: pct(p) })}</strong> {label}: {title}
      </figcaption>
    </figure>
  );
}

export function GrammarCard({ grammar, acc }: { grammar: { id: string; title_en: string }[]; acc: Map<string, GrammarAccuracy> }) {
  const rows = grammar.filter((g) => {
    const a = acc.get(g.id);
    return a && a.recognition.total + a.typed.total > 0;
  });
  if (!rows.length) return <p class="muted">{t('progress.grammar_none')}</p>;
  const tally = (x: { correct: number; total: number }) => (x.total ? t('progress.tally', { c: x.correct, n: x.total }) : t('learner.not_measured'));
  return (
    <ul class="plain-list">
      {rows.map((g) => {
        const a = acc.get(g.id) as GrammarAccuracy;
        return (
          <li key={g.id}>
            <strong>{g.title_en}</strong>
            <br />
            {t('progress.grammar_line', { rec: tally(a.recognition), typed: tally(a.typed), spoken: t('learner.not_measured') })}
          </li>
        );
      })}
    </ul>
  );
}

export function CalibrationCard({ c }: { c: Calibration }) {
  if (c.predicted === null || c.actual === null || c.n < 5) return <p class="muted">{t('progress.calibration_none')}</p>;
  return <p>{t('learner.calibration', { predicted: pct(c.predicted), actual: pct(c.actual) })}</p>;
}
