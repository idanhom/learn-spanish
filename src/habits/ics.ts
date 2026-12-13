/**
 * The reminder file (MOT-12): reminders only through the learner's own calendar, as a downloaded RFC 5545 `.ics`
 * with a weekly RRULE on the planned days and a VALARM at the planned time, quoting the learner's if-then plan.
 * No Web Push, no server. Lines end in CRLF and fold at 75 octets (RFC 5545 3.1); text values escape backslash,
 * semicolon, comma and newlines (3.3.11). DTSTART is a floating local time on the first planned day from today.
 * Days are ISO weekdays: 1 Monday to 7 Sunday.
 */
const BYDAY = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'] as const;

export function escapeText(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Fold one content line at 75 octets, never inside a UTF-8 character. */
export function foldLine(line: string): string {
  const enc = new TextEncoder();
  const parts: string[] = [];
  let cur = '';
  let octets = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    const limit = parts.length ? 74 : 75; // continuation lines start with one space
    if (octets + n > limit) {
      parts.push(cur);
      cur = '';
      octets = 0;
    }
    cur += ch;
    octets += n;
  }
  parts.push(cur);
  return parts.join('\r\n ');
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0');
const utcStamp = (ts: number) => {
  const d = new Date(ts);
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
};

/** ISO weekday (1 Monday to 7 Sunday) of a local date. */
export const isoWeekday = (d: Date): number => ((d.getDay() + 6) % 7) + 1;

/** The first local date on or after `now` that falls on a planned day, at `time` (HH:MM), as a floating DTSTART. */
export function firstStart(days: readonly number[], time: string, now: number): string {
  const [h = 19, m = 0] = time.split(':').map(Number);
  const d = new Date(now);
  for (let i = 0; i < 8; i++) {
    const c = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, h, m);
    if (days.includes(isoWeekday(c)) && (i > 0 || c.getTime() > now)) {
      return `${c.getFullYear()}${pad(c.getMonth() + 1)}${pad(c.getDate())}T${pad(h)}${pad(m)}00`;
    }
  }
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`;
}

export interface IcsInput {
  /** ISO weekdays, 1 Monday to 7 Sunday */
  days: readonly number[];
  /** HH:MM, local */
  time: string;
  now: number;
  uid: string;
  summary: string;
  /** The description, quoting the learner's if-then plan */
  description: string;
  minutes: number;
}

export function icsReminder(i: IcsInput): string {
  const days = [...new Set(i.days)].filter((d) => d >= 1 && d <= 7).sort((a, b) => a - b);
  const byday = (days.length ? days : [1, 2, 3, 4, 5]).map((d) => BYDAY[d - 1]).join(',');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//learn-spanish//reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${i.uid}@learn-spanish`,
    `DTSTAMP:${utcStamp(i.now)}`,
    `DTSTART:${firstStart(days.length ? days : [1, 2, 3, 4, 5], i.time, i.now)}`,
    `DURATION:PT${Math.max(1, Math.round(i.minutes))}M`,
    `RRULE:FREQ=WEEKLY;BYDAY=${byday}`,
    `SUMMARY:${escapeText(i.summary)}`,
    `DESCRIPTION:${escapeText(i.description)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:PT0M',
    `DESCRIPTION:${escapeText(i.description)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(foldLine).join('\r\n') + '\r\n';
}
