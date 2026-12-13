/**
 * The "Source" detail of an image, sentence or clip (CON-05): one tap away, never only in alt text. Shows the
 * title, creator, licence with its link and the source link; links are plain anchors that open only on tap.
 */
import { t } from '../copy';
import { licenseOf } from '../credits/licenses';

export interface SourceFacts {
  title?: string | undefined;
  creator: string;
  url?: string | undefined;
  license: string;
  modified?: boolean | undefined;
}

const LINK = { target: '_blank', rel: 'noopener noreferrer', referrerpolicy: 'no-referrer' } as const;

export function SourceInfo({ source }: { source: SourceFacts }) {
  const lic = licenseOf(source.license);
  return (
    <details class="source-info">
      <summary>{t('credits.source')}</summary>
      <p>
        {source.title && <>{source.title}. </>}
        {t('credits.by', { creator: source.creator })}{' '}
        {lic.url ? (
          <a href={lic.url} {...LINK}>
            {lic.name}
          </a>
        ) : (
          lic.name
        )}
        {source.modified !== undefined && <> {t(source.modified ? 'credits.modified' : 'credits.unmodified')}</>}
      </p>
      {source.url && (
        <p>
          <a href={source.url} {...LINK}>
            {t('credits.open_source')}
          </a>
        </p>
      )}
    </details>
  );
}
