/**
 * `#/settings` (app-architecture "Routes and screens"): weekly target and daily minutes (MOT-16, raises confirmed),
 * target recall with projected minutes (MEM-03), the theme, playback speed, the voice check (SPE-03), the game-layer switches
 * (MOT-26, each one tap here, two from the Me tab), the feedback style (VOI-20), "How this app tries to motivate
 * you" (MOT-15), links to the plan, backup, credits and about, and "Delete all data". No setting removes production
 * or hides a grammar explanation before it was shown once (MTH-18, MTH-19).
 */
import { nextTheme, setTheme, themeMode } from '../app/theme';
import { RateControl } from '../audio/RateControl';
import { t } from '../copy';
import { GAME_ELEMENTS, gameLayer, setGame } from '../habits/game';
import { TargetPicker } from '../habits/TargetPicker';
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
      <h2>{t('settings.goals_title')}</h2>
      <TargetPicker />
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
      <h2>{t('settings.more_title')}</h2>
      <ul class="link-list">
        <li>
          <a href="#/plan">{t('habits.plan_title')}</a>
        </li>
        <li>
          <a href="#/backup">{t('backup.title')}</a>
        </li>
        <li>
          <a href="#/credits">{t('credits.title')}</a>
        </li>
        <li>
          <a href="#/about">{t('about.title')}</a>
        </li>
      </ul>
      <DeleteAll />
    </section>
  );
}
