/**
 * `#/me` (ASM-14, APP-01, MOT-18, S15, S16): a profile of separate measures, never one score. Can-dos first (first
 * success, achieved), the weekly ring, the four skills each from its own items, words met, learning and known with
 * the coverage dial, grammar by format, the calibration card. Time per strand, unit checks with the delayed check,
 * the error notebook, speaking and the weekly log are their own views (`#/me/<view>`), so hours never sit next to
 * skill levels (APP-19 yields to APP-02). Settings, plan, backup, credits and about are one tap away.
 */
import { useMemo } from 'preact/hooks';
import { clock, events, lexicon, projection, units } from '../app/state';
import { t } from '../copy';
import type { Unit } from '../content/types';
import { MomentsLine } from '../habits/MomentsCard';
import { RingCard } from '../habits/RingCard';
import { weekRing } from '../habits/ring';
import { calibration, episodeCoverage, grammarAccuracy, itemStates, skillEstimates, stateCounts } from '../learner';
import { candoViews } from '../progress/candos';
import { CalibrationCard, CandoList, GrammarCard, SkillsCard, WordsCard } from '../progress/Cards';
import { ChecksView } from './me/ChecksView';
import { LogView } from './me/LogView';
import { NotebookView } from './me/NotebookView';
import { SpeakingView } from './me/SpeakingView';
import { TimeView } from './me/TimeView';

const VIEWS = ['time', 'checks', 'notebook', 'speaking', 'log'] as const;

function currentUnit(us: readonly Unit[], started: Set<string>): Unit | undefined {
  return [...us].reverse().find((u) => started.has(u.id)) ?? us[0];
}

function MeHome() {
  const us = units.value ?? [];
  const evs = events.value;
  const cards = projection.value?.state.cards;
  const index = lexicon.value;
  const data = useMemo(() => {
    const now = clock.now();
    const started = new Set(evs.flatMap((e) => (e.type === 'step' && e.completed && e.unit ? [e.unit] : [])));
    const unit = currentUnit(us, started);
    const cov = unit && index && cards ? episodeCoverage(unit, index, cards, now) : null;
    const productions = evs.filter((e) => e.type === 'production' && e.mode === 'spoken');
    const spokenMs = productions.reduce((a, e) => a + (e.type === 'production' ? (e.durMs ?? 0) : 0), 0);
    const grammar = us.filter((u) => started.has(u.id)).flatMap((u) => u.grammar);
    return {
      candos: candoViews(us.filter((u) => started.has(u.id) || u === us[0]), evs),
      skills: skillEstimates(evs, cards ?? new Map(), now),
      spoken: { attempts: productions.length, seconds: spokenMs / 1000 },
      counts: stateCounts(itemStates(evs)),
      dial: cov && unit ? { value: cov.value, title: unit.episode.title_es } : null,
      grammar, acc: grammarAccuracy(evs, grammar.map((g) => g.id)),
      calib: calibration(evs, now), ring: weekRing(evs, now),
    };
  }, [evs, us, cards, index]);

  return (
    <section class="page me">
      <h1>{t('me.title')}</h1>
      <MomentsLine />
      <h2>{t('progress.candos_title')}</h2>
      <CandoList views={data.candos} units={us} />
      <RingCard ring={data.ring} />
      <h2>{t('progress.skills_title')}</h2>
      <SkillsCard skills={data.skills} spoken={data.spoken} />
      <h2>{t('progress.words_title')}</h2>
      <WordsCard counts={data.counts} dial={data.dial} />
      <h2>{t('progress.grammar_title')}</h2>
      <GrammarCard grammar={data.grammar} acc={data.acc} />
      <h2>{t('progress.calibration_title')}</h2>
      <CalibrationCard c={data.calib} />
      <h2>{t('progress.more_title')}</h2>
      <ul class="link-list">
        {VIEWS.map((v) => (
          <li key={v}>
            <a href={`#/me/${v}`}>{t(`progress.views.${v}`)}</a>
          </li>
        ))}
        <li>
          <a href="#/plan">{t('habits.plan_title')}</a>
        </li>
        <li>
          <a href="#/settings">{t('settings.title')}</a>
        </li>
        <li>
          <a href="#/backup">{t('backup.title')}</a>
        </li>
        <li>
          <a href="#/credits">{t('credits.title')}</a>
        </li>
        <li>
          <a href="#/about">{t('about.title')}</a>
        </li>
      </ul>
    </section>
  );
}

export function MeScreen({ sub }: { sub?: string | undefined }) {
  if (!units.value || !projection.value) return <p aria-busy="true">{t('today.loading')}</p>;
  switch (sub) {
    case 'time':
      return <TimeView />;
    case 'checks':
      return <ChecksView />;
    case 'notebook':
      return <NotebookView />;
    case 'speaking':
      return <SpeakingView />;
    case 'log':
      return <LogView />;
    default:
      return <MeHome />;
  }
}
