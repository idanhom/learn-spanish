/**
 * `#/me/data` (S76): what this device's own log says about the course, for the learner who wants to see it and for
 * the questions a design review cannot settle from the code: how long a scene really takes, whether a hint is
 * followed by knowing the word, and how the tap questions after a grammar note go. Counts and minutes, never a
 * score. Nothing is sent anywhere; "Save the log" writes a file on this device.
 */
import { clock, events, units } from '../../app/state';
import { t } from '../../copy';
import { schedulingDay } from '../../core/day';
import { insight, type Timing } from '../../learner';
import { downloadText } from '../../ui/save';
import { MeView } from './BackToMe';

function Times({ rows, planned }: { rows: Timing[]; planned: boolean }) {
  return (
    <table class="table">
      <thead>
        <tr>
          <th scope="col">{t('data.what')}</th>
          <th scope="col">{t('data.runs')}</th>
          <th scope="col">{t('data.minutes')}</th>
          {planned && <th scope="col">{t('data.planned')}</th>}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <th scope="row">{r.title}</th>
            <td>{r.runs}</td>
            <td>{r.minutes}</td>
            {planned && <td>{r.planned ?? ''}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function DataView() {
  const evs = events.value;
  const data = insight(units.value ?? [], evs);
  const save = () => downloadText(`learn-spanish-log-${schedulingDay(clock.now())}.json`, `${JSON.stringify(evs, null, 1)}\n`, 'application/json');
  const none = <p class="muted">{t('data.none')}</p>;
  return (
    <MeView title={t('data.title')}>
      <p class="muted">{t('data.help')}</p>
      <h2>{t('data.scenes')}</h2>
      {data.scenes.length ? <Times rows={data.scenes} planned={false} /> : none}
      <h2>{t('data.steps')}</h2>
      {data.steps.length ? <Times rows={data.steps} planned /> : none}
      <h2>{t('data.hints')}</h2>
      {data.hints.typed ? (
        <>
          <p>{t('data.hints_line', { hinted: data.hints.hinted, typed: data.hints.typed })}</p>
          {data.hints.later > 0 && <p>{t('data.hints_later', { right: data.hints.laterRight, later: data.hints.later })}</p>}
        </>
      ) : none}
      <h2>{t('data.taps')}</h2>
      {data.taps.length ? (
        <table class="table">
          <thead>
            <tr>
              <th scope="col">{t('data.note')}</th>
              <th scope="col">{t('data.tap', { n: 1 })}</th>
              <th scope="col">{t('data.tap', { n: 2 })}</th>
            </tr>
          </thead>
          <tbody>
            {data.taps.map((r, i) => (
              <tr key={`${r.grammar}${i}`}>
                <th scope="row">{r.title}</th>
                {[0, 1].map((k) => <td key={k}>{r.taps[k]?.asked ? t('data.of', { right: r.taps[k]?.right ?? 0, asked: r.taps[k]?.asked ?? 0 }) : ''}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      ) : none}
      <h2>{t('data.log')}</h2>
      <p class="muted">{t('data.log_help', { n: evs.length })}</p>
      <button type="button" class="btn" onClick={save}>{t('data.save')}</button>
    </MeView>
  );
}
