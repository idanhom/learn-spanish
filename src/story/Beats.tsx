/**
 * The story player's beats (mechanics "Story player"): the scene with its OpenMoji image and setting caption, the
 * unscored prediction beat (GAM-10), the branch with Spanish options and play buttons (GAM-12), the prediction
 * resolved, the open question, and the transcript of the whole episode with glosses.
 */
import { useState } from 'preact/hooks';
import { LEARNER_VOICE } from '../audio/manifest';
import { PlayButton } from '../audio/PlayButton';
import type { Episode, Scene, Unit } from '../content/types';
import { t } from '../copy';
import { Picture } from '../exercises/Picture';
import { useNumberKeys } from '../ui/numberKeys';
import { SpanishText } from '../ui/SpanishText';
import { LinesPlayer, LineView } from './Lines';
import { allLines } from './plan';
import { EnglishText } from '../ui/EnglishText';

type Lookup = (items: string[], token: string) => void;

export function SceneView(p: { scene: Scene; n: number; total: number; unit: Unit; onLookup: Lookup; onFinished: () => void }) {
  return (
    <div class="scene">
      <p class="label-tag">{t('story.scene_of', { n: p.n, total: p.total })}</p>
      <div class="scene-setting">
        {p.scene.image && <Picture image={p.scene.image} alt="" />}
        {p.scene.caption_en && <p class="scene-caption">{p.scene.caption_en}</p>}
      </div>
      <LinesPlayer lines={p.scene.lines} unit={p.unit} onLookup={p.onLookup} onFinished={p.onFinished} />
    </div>
  );
}

export function Prediction({ episode, onPick }: { episode: Episode; onPick: (option: number) => void }) {
  const [busy, setBusy] = useState(false);
  useNumberKeys(episode.prediction.options.length, (i) => {
    setBusy(true);
    onPick(i);
  }, !busy);
  return (
    <div class="card prediction">
      <p class="label-tag">{t('story.predict_title')}</p>
      <p class="prompt"><EnglishText text={episode.prediction.question_en} /></p>
      <p class="muted">{t('story.predict_note')}</p>
      <ul class="options">
        {episode.prediction.options.map((o, i) => (
          <li key={i} class="option">
            <button type="button" class="option-btn" disabled={busy} onClick={() => {
              setBusy(true);
              onPick(i);
            }}>
              <span class="option-key" aria-hidden="true">{i + 1}</span>
              <span>{o}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BranchChoice({ episode, exclude, onChoose }: { episode: Episode; exclude?: number | undefined; onChoose: (option: number) => void }) {
  const b = episode.branch;
  if (!b) return null;
  return (
    <div class="card branch">
      <p class="label-tag">{t('story.branch_title')}</p>
      <p class="prompt"><EnglishText text={b.prompt_en} /></p>
      <ul class="options">
        {b.options.map((o, i) => (i === exclude ? null : (
          <li key={i} class="option">
            <button type="button" class="option-btn" onClick={() => onChoose(i)}>
              <SpanishText text={o.label_es} inline />
            </button>
            <PlayButton text={o.label_es} voice={LEARNER_VOICE} quiet label={t('story.hear_option')} />
          </li>
        )))}
      </ul>
    </div>
  );
}

export function BranchLines(p: { episode: Episode; option: number; unit: Unit; onLookup: Lookup; onFinished: () => void }) {
  const o = p.episode.branch?.options[p.option];
  if (!o) return null;
  return (
    <div class="scene">
      <p class="label-tag">{t('story.you_chose')}</p>
      <SpanishText text={o.label_es} unit={p.unit} scope={{ episode: true }} onLookup={p.onLookup} />
      <LinesPlayer key={p.option} lines={o.lines} unit={p.unit} onLookup={p.onLookup} onFinished={p.onFinished} />
    </div>
  );
}

export function Resolution({ guess, answer, correct }: { guess: string; answer: string; correct: boolean }) {
  return (
    <div class="card">
      <p>{t('story.resolved', { guess, answer })}</p>
      {!correct && <p class="muted">{t('story.carriers_later')}</p>}
    </div>
  );
}

export function Transcript({ episode, unit, option, onLookup }: { episode: Episode; unit: Unit; option?: number | undefined; onLookup: Lookup }) {
  const [open, setOpen] = useState(false);
  const branch = option === undefined ? [] : (episode.branch?.options[option]?.lines ?? []);
  const lines = option === undefined ? allLines(episode) : [...episode.scenes.flatMap((s) => s.lines), ...branch];
  return (
    <div class="transcript">
      <button type="button" class="btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        {t(open ? 'story.transcript_hide' : 'story.transcript_show')}
      </button>
      {open && (
        <ol class="line-list">
          {lines.map((l, i) => <LineView key={i} line={l} n={i + 1} unit={unit} played captions onLookup={onLookup} />)}
        </ol>
      )}
    </div>
  );
}
