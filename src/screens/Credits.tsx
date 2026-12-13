/**
 * `#/credits` (CON-04, S6, S21, S22): offline, at most 2 taps from every screen (Me, or the header menu inside a
 * session). Per source: title, creator, source link, licence with its link and the modification note. Sources come
 * from `content/credits.json` (a lazy chunk), the course's own content from `course.json` provenance, the voices
 * from `public/audio/MODEL-CARD.md` (read from the app's own origin), and code licences from src/credits/static.ts.
 * Links are plain anchors that open only on tap.
 */
import { useEffect, useState } from 'preact/hooks';
import { units } from '../app/state';
import { t } from '../copy';
import { course } from '../content';
import { licenseOf } from '../credits/licenses';
import { CODE_CREDITS } from '../credits/static';
import { NativeNotice } from './About';

interface Source {
  title: string;
  creator: string;
  url: string;
  license: string;
  note?: string;
}

const loadCredits = import.meta.glob<{ sources: Source[] }>('/content/credits.json', { import: 'default' });
const LINK = { target: '_blank', rel: 'noopener noreferrer', referrerpolicy: 'no-referrer' } as const;

function SourceRow({ s, note }: { s: Source; note?: string | undefined }) {
  const lic = licenseOf(s.license);
  return (
    <li class="credit">
      <strong>{s.title}</strong>
      <br />
      {t('credits.by', { creator: s.creator })}{' '}
      {lic.url ? <a href={lic.url} {...LINK}>{lic.name}</a> : lic.name}
      <br />
      <a href={s.url} {...LINK}>
        {s.url}
      </a>
      {(note ?? s.note) && <p class="muted">{note ?? s.note}</p>}
    </li>
  );
}

export function CreditsScreen() {
  const [sources, setSources] = useState<Source[] | null>(null);
  const [card, setCard] = useState<string | null>(null);
  useEffect(() => {
    const load = Object.values(loadCredits)[0];
    if (load) void load().then((c) => setSources(c.sources)).catch(() => setSources([]));
    else setSources([]);
  }, []);
  const openCard = async () => {
    try {
      const r = await fetch(`${import.meta.env.BASE_URL}audio/MODEL-CARD.md`);
      setCard(r.ok ? await r.text() : t('credits.card_missing'));
    } catch {
      setCard(t('credits.card_missing'));
    }
  };
  const p = course.provenance_default;
  const lic = licenseOf(p.license);
  return (
    <section class="page credits">
      <h1>{t('credits.title')}</h1>
      <NativeNotice units={units.value} />
      <h2>{t('credits.course_title')}</h2>
      <p>
        {t('credits.course_line', { creator: p.creator })}{' '}
        {lic.url ? <a href={lic.url} {...LINK}>{lic.name}</a> : lic.name}
      </p>
      <p class="muted">{t('credits.course_note')}</p>
      <h2>{t('credits.sources_title')}</h2>
      {sources === null ? <p aria-busy="true">{t('app.loading')}</p> : (
        <ul class="credit-list">
          {sources.map((s) => <SourceRow key={s.title} s={s} />)}
        </ul>
      )}
      <h2>{t('credits.voices_title')}</h2>
      <p>{t('credits.voices_line', { n: course.voices.length })}</p>
      <details class="card" onToggle={(e) => (e.target as HTMLDetailsElement).open && card === null && void openCard()}>
        <summary>{t('credits.model_card')}</summary>
        {card === null ? <p aria-busy="true">{t('app.loading')}</p> : <pre class="model-card">{card}</pre>}
      </details>
      <h2>{t('credits.code_title')}</h2>
      <ul class="credit-list">
        {CODE_CREDITS.map((c) => <SourceRow key={c.title} s={c} note={t(`credits.notes.${c.noteKey}`)} />)}
      </ul>
      <p class="muted">{t('credits.app_license')}</p>
    </section>
  );
}
