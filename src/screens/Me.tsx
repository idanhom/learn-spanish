/**
 * `#/me` (ASM-14, APP-01, MOT-18, S15, S16, S33): progress only, as separate measures and never one score. The
 * moments line, what the learner can do (first success, achieved) and what comes next, the weekly ring, then one
 * list of measures, each on its own view (`#/me/<view>`): the four skills each from its own items, words met,
 * learning and known with the coverage dial, grammar by format, the calibration card, time per strand, unit checks
 * with the delayed check, and speaking. Hours never sit next to skill levels (APP-19 yields to APP-02). Goals live
 * on the Plan page and the rest in the header menu.
 */
import { useMemo } from 'preact/hooks';
import { clock, events, lexicon, projection, units } from '../app/state';
import { t } from '../copy';
import type { Unit } from '../content/types';
import { MomentsLine } from '../habits/MomentsCard';
import { RingCard } from '../habits/RingCard';
import { weekRing } from '../habits/ring';
import { calibration, episodeCoverage, grammarAccuracy, itemStates, latestStayed, measuresWithData, skillEstimates, wordStateCounts } from '../learner';
import { unitProgress } from '../planner/progress';
import { candoViews } from '../progress/candos';
import type { Step } from '../store/events';
import { dateText } from '../ui/dates';
import { CalibrationCard, CandoList, GrammarCard, SkillsCard, WordsCard } from '../progress/Cards';
import { MeView } from './me/BackToMe';
import { ChecksView } from './me/ChecksView';
import { DataView } from './me/DataView';
import { SpeakingView } from './me/SpeakingView';
import { TimeView } from './me/TimeView';

const COMING_MAX = 4;

function startedUnits(us: readonly Unit[]): Set<string> {
  return new Set(events.value.flatMap((e) => (e.type === 'step' && e.completed && e.unit ? [e.unit] : [])).filter((id) => us.some((u) => u.id === id)));
}

function currentUnit(us: readonly Unit[], started: Set<string>): Unit | undefined {
  return [...us].reverse().find((u) => started.has(u.id)) ?? us[0];
}

function MeHome() {
  const us = units.value ?? [];
  const evs = events.value;
  const data = useMemo(() => {
    const started = startedUnits(us);
    // What comes next is in units the learner takes, not in skipped ones (S45).
    const progress = unitProgress(us, evs.filter((e): e is Step => e.type === 'step'));
    const skipped = (id: string) => progress.get(id)?.placedOut === true;
    const next = us.find((u) => !skipped(u.id) && progress.get(u.id)?.lastSessionDay === undefined);
    const views = candoViews(us.filter((u) => started.has(u.id) || u === next), evs);
    return {
      reached: views.filter((v) => v.status !== 'not_yet'),
      coming: views.filter((v) => v.status === 'not_yet' && !skipped(v.unit)).slice(0, COMING_MAX),
      ring: weekRing(evs, clock.now()),
      counts: wordStateCounts(itemStates(evs)),
      measures: measuresWithData(evs),
      stayed: latestStayed(evs, clock.now()),
    };
  }, [evs, us]);

  return (
    <section class="page me">
      <h1>{t('me.title')}</h1>
      <MomentsLine />
      <h2>{t('progress.candos_title')}</h2>
      {data.reached.length ? <CandoList views={data.reached} units={us} /> : <p class="muted">{t('progress.candos_none_yet')}</p>}
      {data.coming.length > 0 && (
        <>
          <h2>{t('progress.coming_title')}</h2>
          <CandoList views={data.coming} units={us} />
        </>
      )}
      <RingCard ring={data.ring} />
      {data.stayed && (
        <section class="card stayed">
          <h2 class="h-small">{t('progress.stayed_title')}</h2>
          <p>{t('progress.stayed_line', { week: dateText(data.stayed.week), asked: data.stayed.asked, right: data.stayed.right })}</p>
        </section>
      )}
      <h2>{t('progress.measures_title')}</h2>
      {data.measures.length === 0 && <p class="muted">{t('progress.measures_none')}</p>}
      <ul class="measure-links">
        {data.measures.map((v) => (
          <li key={v}>
            <a href={`#/me/${v}`} class="measure-link">
              <span>{t(`progress.views.${v}`)}</span>
              {v === 'words' && <span class="muted">{t('progress.words_line', { met: data.counts.met + data.counts.learning + data.counts.known, known: data.counts.known })}</span>}
            </a>
          </li>
        ))}
      </ul>
      {evs.length > 0 && (
        <p>
          <a href="#/me/data">{t('data.link')}</a>
        </p>
      )}
    </section>
  );
}

function SkillsView() {
  const evs = events.value;
  const cards = projection.value?.state.cards;
  const now = clock.now();
  const productions = evs.filter((e) => e.type === 'production' && e.mode === 'spoken');
  const seconds = productions.reduce((a, e) => a + (e.type === 'production' ? (e.durMs ?? 0) : 0), 0) / 1000;
  return (
    <MeView title={t('progress.views.skills')}>
      <SkillsCard skills={skillEstimates(evs, cards ?? new Map(), now)} spoken={{ attempts: productions.length, seconds }} />
    </MeView>
  );
}

function WordsView() {
  const us = units.value ?? [];
  const cards = projection.value?.state.cards;
  const index = lexicon.value;
  const unit = currentUnit(us, startedUnits(us));
  const cov = unit && index && cards ? episodeCoverage(unit, index, cards, clock.now()) : null;
  return (
    <MeView title={t('progress.views.words')}>
      <WordsCard counts={wordStateCounts(itemStates(events.value))} dial={cov && unit ? { value: cov.value, title: unit.episode.title_es } : null} />
    </MeView>
  );
}

function GrammarView() {
  const us = units.value ?? [];
  const started = startedUnits(us);
  const grammar = us.filter((u) => started.has(u.id)).flatMap((u) => u.grammar);
  return (
    <MeView title={t('progress.views.grammar')}>
      <GrammarCard grammar={grammar} acc={grammarAccuracy(events.value, grammar.map((g) => g.id))} />
    </MeView>
  );
}

function MemoryView() {
  return (
    <MeView title={t('progress.views.memory')}>
      <CalibrationCard c={calibration(events.value, clock.now())} />
    </MeView>
  );
}

export function MeScreen({ sub }: { sub?: string | undefined }) {
  if (!units.value || !projection.value) return <p aria-busy="true">{t('today.loading')}</p>;
  switch (sub) {
    case 'skills':
      return <SkillsView />;
    case 'words':
      return <WordsView />;
    case 'grammar':
      return <GrammarView />;
    case 'memory':
      return <MemoryView />;
    case 'time':
      return <TimeView />;
    case 'checks':
      return <ChecksView />;
    case 'speaking':
      return <SpeakingView />;
    case 'data':
      return <DataView />;
    default:
      return <MeHome />;
  }
}
