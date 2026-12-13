/**
 * `#/path`, minimal for now: the course's stages and units in course order; a listed unit without a file shows as
 * "Coming later", never an error (app-architecture "Content loading"). Unit pages, can-dos, the check and the prep
 * pack come with the progress views (part 4).
 */
import { course } from '../content';
import { units } from '../app/state';
import { t } from '../copy';

export function Path() {
  const loaded = new Map((units.value ?? []).map((u) => [u.id, u]));
  return (
    <section>
      <h1>{t('path.title')}</h1>
      {course.stages.map((s) => (
        <section key={s.id} class="stage">
          <h2>{s.title_en}</h2>
          <ol class="units">
            {s.units.map((id) => {
              const u = loaded.get(id);
              return (
                <li key={id}>
                  {u ? <a href={`#/unit/${id}`}>{u.title}</a> : <span class="muted">{t('content.coming_later')}</span>}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </section>
  );
}
