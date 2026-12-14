/**
 * Pick 1 to 3 preset moments (MOT-24, S27, S31), each with the learner's own words optional. Moments whose steps the
 * built units already teach are listed first, each with how many steps the course has so far. At 3 the other boxes
 * are disabled and a status line says why. Saving writes one `plan` event with the picks in order; on the Plan page
 * (`allowEmpty`) saving with none ticked clears them. Used by the moments offer and by `#/plan`.
 */
import { useState } from 'preact/hooks';
import { append, units } from '../app/state';
import { VISION_SCENES_MAX } from '../config';
import { course } from '../content';
import { t } from '../copy';
import { builtSteps } from './moments';
import { visionEvent, type Vision } from './onboarding';

export interface MomentPickerProps {
  saveLabel: string;
  secondaryLabel: string;
  onSaved: () => void;
  onSecondary: () => void;
  initial?: readonly Vision[] | undefined;
  /** Saving with none ticked clears the moments (the Plan page); otherwise Save needs a tick. */
  allowEmpty?: boolean;
}

export function MomentPicker({ saveLabel, secondaryLabel, onSaved, onSecondary, initial = [], allowEmpty = false }: MomentPickerProps) {
  const us = units.value ?? [];
  const all = course.moments ?? [];
  const built = new Map(all.map((m) => [m.id, builtSteps(m, us)]));
  const moments = [...all].sort((a, b) => Number((built.get(b.id) ?? 0) > 0) - Number((built.get(a.id) ?? 0) > 0));
  const known = initial.filter((v) => v.moment && all.some((m) => m.id === v.moment));
  // An older scene in the learner's own words (or a moment the course no longer has) stays, ticked, until unticked.
  const [others, setOthers] = useState<readonly Vision[]>(() => initial.filter((v) => !known.includes(v)));
  const [picked, setPicked] = useState<string[]>(() => known.map((v) => v.moment as string));
  const [words, setWords] = useState<Record<string, string>>(() =>
    Object.fromEntries(known.flatMap((v) => (v.scene !== all.find((m) => m.id === v.moment)?.text_en ? [[v.moment as string, v.scene]] : []))));
  const [open, setOpen] = useState<string[]>(() => Object.keys(words));
  const full = picked.length + others.length >= VISION_SCENES_MAX;

  const toggle = (id: string) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  const save = async () => {
    const scenes = picked.flatMap((id) => {
      const m = all.find((x) => x.id === id);
      return m ? [{ scene: words[id]?.trim() || m.text_en, candos: m.steps.map((s) => s.cando), moment: m.id }] : [];
    });
    const e = visionEvent([...others, ...scenes]);
    if (e) await append(e);
    onSaved();
  };
  return (
    <form class="moment-picker">
      <fieldset class="moment-picks">
        <legend class="visually-hidden">{t('habits.moments_legend')}</legend>
        {others.map((v, i) => (
          <div key={`own-${i}`} class="moment-pick">
            <label class="check">
              <input type="checkbox" checked onChange={() => setOthers(others.filter((x) => x !== v))} />
              <span>{v.scene}</span>
            </label>
          </div>
        ))}
        {moments.map((m) => {
          const on = picked.includes(m.id);
          const n = built.get(m.id) ?? 0;
          const wordsId = `moment-words-${m.id.replace(/\W/g, '-')}`;
          return (
            <div key={m.id} class="moment-pick">
              <label class="check">
                <input type="checkbox" name="moment" value={m.id} checked={on} disabled={!on && full} onChange={() => toggle(m.id)} />
                <span>
                  {m.text_en}{' '}
                  <span class="muted">{n > 0 ? t('habits.moment_built', { n, total: m.steps.length }) : t('habits.moment_built_none')}</span>
                </span>
              </label>
              {on && !open.includes(m.id) && (
                <button type="button" class="btn btn-quiet btn-small moment-words-add" onClick={() => setOpen([...open, m.id])}>
                  {t('habits.moment_words_add')}
                </button>
              )}
              {on && open.includes(m.id) && (
                <p class="field moment-words">
                  <label for={wordsId}>{t('habits.moment_words')}</label>
                  <textarea id={wordsId} class="text-input" rows={2} maxLength={200} value={words[m.id] ?? ''}
                    placeholder={t('habits.moment_words_hint')}
                    onInput={(e) => setWords({ ...words, [m.id]: (e.target as HTMLTextAreaElement).value })} />
                </p>
              )}
            </div>
          );
        })}
      </fieldset>
      {full && <p role="status" class="muted">{t('habits.moments_cap', { n: VISION_SCENES_MAX })}</p>}
      <div class="btn-row">
        <button type="submit" class="btn btn-primary" disabled={!picked.length && !others.length && !allowEmpty} onClick={(e) => { e.preventDefault(); void save(); }}>
          {saveLabel}
        </button>
        <button type="button" class="btn btn-quiet" onClick={onSecondary}>
          {secondaryLabel}
        </button>
      </div>
    </form>
  );
}
