/**
 * The learner's own line above the reply to it, as in a chat (S63): with a check when the Spanish fits, with one way to
 * answer after a word or a slip (with its clip), and with nothing when the reply corrects it. It needs no tap and goes with the reply.
 */
import { useEffect } from 'preact/hooks';
import { PlayButton } from '../audio/PlayButton';
import { LEARNER_VOICE } from '../audio/manifest';
import { t } from '../copy';
import { announce } from '../ui/StatusRegion';
import type { Verdict } from './verdict';

export function MyLine({ text, verdict }: { text: string; verdict: Verdict }) {
  const { kind } = verdict;
  const [key, es] = kind === 'good' ? ['scene.mine.spelled', verdict.spelled] : ['scene.mine.way', kind === 'understood' ? verdict.way : undefined];
  // The line is not in a live region of its own (it comes with the reply), so the shell's region says how it landed.
  const heard = kind === 'none' ? '' : [t(`scene.mine.${kind}`), es ? `${t(key)} ${es}` : ''].filter(Boolean).join(' ');
  useEffect(() => {
    if (heard) announce(heard);
  }, [text, heard]);
  return (
    <div class={`my-line is-${kind}`}>
      <p>
        <strong>{t('scene.mine.you')}</strong> <span lang="es-MX">{text}</span>
        {kind === 'good' && <><span class="my-line-check" aria-hidden="true">✓</span><span class="visually-hidden">{t('scene.mine.good')}</span></>}
      </p>
      {(kind === 'choice' || kind === 'understood') && <p class="my-line-note">{t(`scene.mine.${kind}`)}</p>}
      {es && (
        <p class="my-line-note">
          {t(key)} <span lang="es-MX">{es}</span>{' '}
          {/* The right form is heard too (MEM-08); quiet, because a line with the learner's own name has no clip. */}
          <PlayButton text={es} voice={LEARNER_VOICE} quiet compact />
        </p>
      )}
    </div>
  );
}
