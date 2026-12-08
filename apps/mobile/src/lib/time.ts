import type { Lang } from '../i18n';

/**
 * India has a single timezone and no DST, so a fixed +05:30 offset is exact.
 * We deliberately avoid `Intl` with a `timeZone` option — Hermes builds ship
 * without full ICU data on some Android devices, and a wrong day boundary would
 * silently misfile a whole day's entries.
 */
const IST_OFFSET_MINUTES = 330;
const MS_PER_DAY = 86_400_000;

/** Current instant as an ISO-8601 UTC string. All timestamps are stored in UTC. */
export function nowIso(): string {
  return new Date().toISOString();
}

/** The `YYYY-MM-DD` calendar date in IST for a given instant (default: now). */
export function istDate(at: Date | string = new Date()): string {
  const d = typeof at === 'string' ? new Date(at) : at;
  return new Date(d.getTime() + IST_OFFSET_MINUTES * 60_000)
    .toISOString()
    .slice(0, 10);
}

/** Clock time in IST as `HH:MM`. */
export function istTime(at: Date | string = new Date()): string {
  const d = typeof at === 'string' ? new Date(at) : at;
  return new Date(d.getTime() + IST_OFFSET_MINUTES * 60_000)
    .toISOString()
    .slice(11, 16);
}

/** Shifts a `YYYY-MM-DD` date string by whole days. */
export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d) + days * MS_PER_DAY)
    .toISOString()
    .slice(0, 10);
}

/** Whole days between two `YYYY-MM-DD` strings (`to - from`). */
export function daysBetween(from: string, to: string): number {
  const parse = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((parse(to) - parse(from)) / MS_PER_DAY);
}

/**
 * Journey day number, 1-based — the start date is day 1, not day 0. A pilgrim
 * counting days out loud says "आज तिसरा दिवस", so off-by-one here is visible.
 */
export function journeyDay(startDate: string, on: string = istDate()): number {
  return Math.max(1, daysBetween(startDate, on) + 1);
}

const MONTHS: Record<Lang, string[]> = {
  mr: [
    'जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून',
    'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर',
  ],
  hi: [
    'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
    'जुलाई', 'अगस्त', 'सितंबर', 'अक्तूबर', 'नवंबर', 'दिसंबर',
  ],
  en: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
};

const WEEKDAYS: Record<Lang, string[]> = {
  mr: ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};

/** e.g. `१२ डिसेंबर` → rendered as "12 डिसेंबर" (Latin digits stay readable). */
export function formatDate(dateStr: string, lang: Lang): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const month = MONTHS[lang][m - 1] ?? String(m);
  return lang === 'en' ? `${d} ${month} ${y}` : `${d} ${month} ${y}`;
}

/** Short form without the year, for dense lists. */
export function formatDateShort(dateStr: string, lang: Lang): string {
  const [, m, d] = dateStr.split('-').map(Number);
  return `${d} ${MONTHS[lang][m - 1] ?? m}`;
}

export function formatWeekday(dateStr: string, lang: Lang): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return WEEKDAYS[lang][new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

/** "आज" / "काल" when applicable, otherwise the formatted date. */
export function friendlyDate(dateStr: string, lang: Lang): string {
  const today = istDate();
  if (dateStr === today) {
    return { mr: 'आज', hi: 'आज', en: 'Today' }[lang];
  }
  if (dateStr === addDays(today, -1)) {
    return { mr: 'काल', hi: 'कल', en: 'Yesterday' }[lang];
  }
  return formatDate(dateStr, lang);
}
