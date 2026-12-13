/**
 * The dialogue engine behind a thin view (mechanics "Dialogue engine"; ARC-16): one engine per run, a transcript of
 * what was said, the short note of the last answer (an intent's `feedback_en`, the register hint, "In Spanish,
 * please"), and the engine's events appended in order after every action, each awaited (ARC-06). Leaving mid-run
 * writes the run as incomplete.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../../copy';
import type { Dialogue } from '../../content/types';
import { DialogueEngine, fillName, type Result, type RunOptions, type View } from '../../dialogue';
import type { EventInput, Level } from '../../store/events';
import { speakerName } from '../../story/Lines';
import { activeTurn } from './active';

export interface Entry {
  key: number;
  who: 'partner' | 'learner';
  speaker: string;
  es: string;
  en?: string | undefined;
  register?: string | undefined;
  repair?: boolean;
  note?: string | undefined;
  /** A learner answer in English: shown as typed, with no glosses */
  english?: boolean;
  /** A partner line whose clip played to its end (its English may open, LIS-23) */
  played?: boolean;
  /** A learner line typed by the learner: it has no clip, "Hear it" uses a local voice (SPE-02) */
  typed?: boolean;
}

export interface DialogueRunState {
  engine: DialogueEngine;
  view: View;
  entries: Entry[];
  captioned: boolean;
  /** Partner line done; `played` when its clip ended rather than Continue */
  advance: (played: boolean) => void;
  submit: (text: string, input: 'choice' | 'typed') => void;
  acceptRecast: () => void;
  spoken: (confirmed: boolean) => void;
  stepDown: (level: Level) => void;
  showText: () => void;
}

const REGISTER_KEY: Record<string, string> = { tu: 'dialogue.register_tu', usted: 'dialogue.register_usted', ustedes: 'dialogue.register_ustedes' };

/** The one-line note an answer leaves on screen. */
export function resultNote(r: Result | null): string | undefined {
  if (!r) return undefined;
  if (r.kind === 'matched') return r.feedback_en;
  if (r.kind === 'english') return t('checker.prompts.english');
  if (r.kind === 'wrong_register') {
    return t('dialogue.register_hint', { name: speakerName(r.speaker), register: t(REGISTER_KEY[r.register ?? ''] ?? 'dialogue.register_usted'), model: r.model });
  }
  return undefined;
}

export function useDialogueRun(dialogue: Dialogue, options: RunOptions, write: (e: EventInput) => Promise<unknown>): DialogueRunState {
  const [engine] = useState(() => new DialogueEngine(dialogue, options));
  const [view, setView] = useState<View>(() => engine.view());
  const [entries, setEntries] = useState<Entry[]>([]);
  const [captioned, setCaptioned] = useState(false);
  const flushed = useRef(0);
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const key = useRef(0);

  const flush = () => {
    const out = engine.events.slice(flushed.current);
    flushed.current = engine.events.length;
    chain.current = chain.current.then(async () => {
      for (const e of out) await write(e);
    });
  };
  const add = (e: Omit<Entry, 'key'>) => setEntries((xs) => [...xs, { ...e, key: key.current++ }]);
  const after = () => {
    flush();
    setView(engine.view());
  };

  useEffect(() => () => {
    activeTurn.value = null;
    if (!engine.done) {
      engine.leave();
      flush();
    }
  }, []);
  useEffect(() => {
    activeTurn.value = view.kind === 'turn'
      ? { dialogue: dialogue.id, node: view.node.id, level: view.level, model: fillName(view.node.model_es ?? '', options.learnerName), options: view.options }
      : null;
  }, [view]);

  return {
    engine, view, entries, captioned,
    advance(played) {
      if (view.kind !== 'partner') return;
      add({ who: 'partner', speaker: view.node.speaker ?? dialogue.partner, es: view.es, en: view.node.en, register: view.node.register, repair: view.repair, played });
      engine.advance();
      after();
    },
    submit(text, input) {
      const r = engine.submit(text, input);
      add({ who: 'learner', speaker: 'learner', es: text, note: resultNote(r), english: r.kind === 'english', typed: input === 'typed' });
      after();
    },
    acceptRecast() {
      if (view.kind !== 'recast') return;
      const r = engine.acceptRecast();
      add({ who: 'learner', speaker: 'learner', es: view.model, note: resultNote(r) });
      after();
    },
    spoken(confirmed) {
      const model = view.kind === 'turn' && view.node.model_es ? fillName(view.node.model_es, options.learnerName) : undefined;
      const r = engine.spokenAnswer(confirmed);
      if (r && model) add({ who: 'learner', speaker: 'learner', es: model, note: resultNote(r) });
      after();
    },
    stepDown(level) {
      engine.stepDown(level);
      after();
    },
    showText() {
      engine.showText();
      setCaptioned(true);
    },
  };
}
