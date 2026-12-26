/**
 * `#/settings` (S33: how lessons behave; goals live on the Plan page): the name in conversations, the feedback style,
 * target recall with projected minutes (MEM-03), the theme, playback speed, the voice check (SPE-03), the game-layer switches
 * (MOT-26), the feedback style (VOI-20), "How this app tries to motivate you" (MOT-15) and "Delete all data"; the
 * plan, backup, credits and about are in the header menu. No setting removes production
 * or hides a grammar explanation before it was shown once (MTH-18, MTH-19).
 */
import { preview, switchPreview } from '../app/preview';
import { nextTheme, setTheme, themeMode } from '../app/theme';
import { RateControl } from '../audio/RateControl';
import { t } from '../copy';
import { GAME_ELEMENTS, gameLayer, setGame } from '../habits/game';
import { DeleteAll } from './settings/DeleteAll';
import { FeedbackStyleSetting } from './settings/FeedbackStyle';
import { Motivation } from './settings/Motivation';
import { NameSetting } from './settings/NameSetting';
import { RetentionPicker } from './settings/RetentionPicker';
import { VoiceCheck } from './settings/VoiceCheck';

export function SettingsScreen() {
  const game = gameLayer.value;
  return (
    <section class="page settings">
      <h1>{t('settings.title')}</h1>
      <h2>{t('settings.lessons_title')}</h2>
      <NameSetting />
      <FeedbackStyleSetting />
      <h2>{t('settings.reviews_title')}</h2>
      <RetentionPicker />
      <h2>{t('shell.theme_title')}</h2>
      <p>
        <button type="button" class="btn" onClick={() => setTheme(nextTheme(themeMode.value))}>
          {t('shell.theme', { mode: t(`shell.theme_${themeMode.value}`) })}
        </button>
      </p>
      <h2>{t('settings.audio_title')}</h2>
      <RateControl />
      <VoiceCheck />
      <h2>{t('settings.game_title')}</h2>
      <fieldset>
        <legend>{t('settings.game_legend')}</legend>
        {GAME_ELEMENTS.map((g) => (
          <label key={g} class="check">
            <input type="checkbox" checked={game[g]} onChange={(e) => setGame(g, (e.target as HTMLInputElement).checked)} /> {t(`settings.game.${g}`)}
          </label>
        ))}
        <p class="muted">{t('settings.game_help')}</p>
      </fieldset>
      <Motivation />
      <h2>{t('preview.title')}</h2>
      <p class="muted">{t('preview.help')}</p>
      <button type="button" class="btn" onClick={() => switchPreview(!preview.value)}>
        {t(preview.value ? 'preview.leave' : 'preview.start')}
      </button>
      {!preview.value && (
        <p>
          <a class="link-tap" href="#/me/data">{t('data.link')}</a>
        </p>
      )}
      {!preview.value && <DeleteAll />}
    </section>
  );
}
