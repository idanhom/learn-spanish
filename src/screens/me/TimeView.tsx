/**
 * `#/me/time` (ASM-15, S18, SLA-23): hours per strand, on their own view and away from the skill measures (APP-19
 * yields to APP-02). In-app minutes and self-reported minutes (outside input, missions, conversations) are shown
 * apart, the latter labelled self-reported (ASM-25). The learner can log outside input here.
 */
import { useState } from 'preact/hooks';
import { append, events } from '../../app/state';
import { t } from '../../copy';
import { strandTime } from '../../progress/summary';
import type { InputLog } from '../../store/events';
import { MeView } from './BackToMe';

const KINDS: InputLog['kind'][] = ['video', 'podcast', 'reading', 'other'];
const hours = (m: number) => (Math.round((m / 60) * 10) / 10).toString();

export function TimeView() {
  const rows = strandTime(events.value);
  const [minutes, setMinutes] = useState('');
  const [kind, setKind] = useState<InputLog['kind']>('podcast');
  const [saved, setSaved] = useState(false);
  const n = Number(minutes);
  const log = async () => {
    if (!(n > 0 && n <= 600)) return;
    await append({ type: 'input_log', minutes: Math.round(n), kind });
    setMinutes('');
    setSaved(true);
  };
  return (
    <MeView title={t('progress.views.time')}>
      <p class="muted">{t('progress.time_help')}</p>
      <table class="table">
        <thead>
          <tr>
            <th scope="col">{t('progress.strand')}</th>
            <th scope="col">{t('progress.in_app')}</th>
            <th scope="col">{t('progress.self_reported')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.strand}>
              <th scope="row">{t(`progress.strands.${r.strand}`)}</th>
              <td>{t('progress.hours', { h: hours(r.appMinutes) })}</td>
              <td>{t('progress.hours', { h: hours(r.selfMinutes) })}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>{t('progress.log_input_title')}</h2>
      <p class="field">
        <label for="input-minutes">{t('progress.log_minutes')}</label>
        <input id="input-minutes" class="text-input" type="number" inputMode="numeric" min={1} max={600} value={minutes} onInput={(e) => { setMinutes((e.target as HTMLInputElement).value); setSaved(false); }} />
      </p>
      <fieldset>
        <legend>{t('progress.log_kind')}</legend>
        <div class="btn-row">
          {KINDS.map((k) => (
            <button key={k} type="button" class="btn btn-small" aria-pressed={kind === k} onClick={() => setKind(k)}>
              {t(`progress.input_kinds.${k}`)}
            </button>
          ))}
        </div>
      </fieldset>
      <button type="button" class="btn btn-primary" disabled={!(n > 0 && n <= 600)} onClick={() => void log()}>
        {t('progress.log_save')}
      </button>
      {saved && <p role="status" class="fb-note">{t('progress.log_saved')}</p>}
    </MeView>
  );
}
