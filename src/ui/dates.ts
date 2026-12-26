/**
 * Scheduling days (`YYYY-MM-DD`) in plain words for the learner (S29): "today", "tomorrow", "yesterday", a weekday
 * within the coming week ("on Thursday"), otherwise the date ("on 28 December"). English month and weekday names,
 * as the rest of the copy.
 */
import { daysBetween } from '../core/day';
import { t } from '../copy';

const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long' });
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' });

const noon = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1, 12);
};

/** "28 December" */
export function dateText(day: string): string {
  return date.format(noon(day));
}

/** The same words at the start of a line: "Tomorrow", "On Thursday". */
export const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** When `day` is, seen from `today`: "today", "tomorrow", "yesterday", "on Thursday" or "on 28 December". */
export function whenText(day: string, today: string): string {
  const diff = daysBetween(today, day);
  if (diff === 0) return t('dates.today');
  if (diff === 1) return t('dates.tomorrow');
  if (diff === -1) return t('dates.yesterday');
  if (diff > 1 && diff < 7) return t('dates.on_weekday', { weekday: weekday.format(noon(day)) });
  return t('dates.on_date', { date: dateText(day) });
}
