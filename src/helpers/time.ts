// Times as the kit writes them: absolute in UTC, the same for every reader
// in any zone; how long ago, in the reader's language; and the reader's own
// date and clock.

const pad = (value: number) => String(value).padStart(2, '0');

/** "14:22:18 UTC" today, "2026-05-09 14:22:18 UTC" another day. */
export function utcStamp(date: Date, now: Date): string {
  const time = `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(
    date.getUTCSeconds(),
  )} UTC`;
  const day = date.toISOString().slice(0, 10);

  return day === now.toISOString().slice(0, 10) ? time : `${day} ${time}`;
}

// Each unit while its rounded count stays under the next one's threshold:
// never "60 minutes ago" or "24 hours ago".
const UNITS: [Intl.RelativeTimeFormatUnit, number, number][] = [
  ['second', 1, 60],
  ['minute', 60, 60],
  ['hour', 3600, 24],
  ['day', 24 * 3600, 7],
  ['week', 7 * 24 * 3600, 5],
  ['month', 30 * 24 * 3600, 12],
  ['year', 365 * 24 * 3600, Number.POSITIVE_INFINITY],
];

// One formatter per language, built once. A tag the browser does not take
// ("en_US") falls back to the browser's language rather than breaking.
const relativeFormatters = new Map<string, Intl.RelativeTimeFormat>();

function relativeFormatter(locale?: string): Intl.RelativeTimeFormat {
  const key = locale ?? '';
  let format = relativeFormatters.get(key);

  if (!format) {
    try {
      format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    } catch {
      format = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
    }

    relativeFormatters.set(key, format);
  }

  return format;
}

/** "4 minutes ago", "3 hours ago", "yesterday", in `locale`. */
export function relativeTime(date: Date, now: Date, locale?: string): string {
  const seconds = (date.getTime() - now.getTime()) / 1000;
  const format = relativeFormatter(locale);

  // A clock a little ahead of the reader's: "now", not "in 30 seconds".
  if (seconds > 0 && seconds < 60) {
    return format.format(0, 'second');
  }

  const sign = seconds < 0 ? -1 : 1;

  for (const [unit, size, next] of UNITS) {
    const count = Math.round(Math.abs(seconds) / size);

    if (count < next) {
      return format.format(sign * count, unit);
    }
  }

  return '';
}

/**
 * Milliseconds until a relative time may read differently: every second
 * under a minute, less often as it gets older.
 */
export function relativeTick(date: Date, now: Date): number {
  const age = Math.abs(now.getTime() - date.getTime()) / 1000;

  if (age < 60) {
    return 1000;
  }

  if (age < 3600) {
    return 15_000;
  }

  return age < 24 * 3600 ? 5 * 60_000 : 60 * 60_000;
}

// Date formatters are costly to build: one per language and options.
const dateFormatters = new Map<string, Intl.DateTimeFormat>();

/** A date formatter for `locale`, cached; an unknown tag falls back as above. */
export function dateFormatter(
  locale: string | undefined,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${locale ?? ''}|${JSON.stringify(options)}`;
  let format = dateFormatters.get(key);

  if (!format) {
    try {
      format = new Intl.DateTimeFormat(locale, options);
    } catch {
      format = new Intl.DateTimeFormat(undefined, options);
    }

    dateFormatters.set(key, format);
  }

  return format;
}

/** A date from what a record holds; `undefined` when it is not one. */
export function toDate(value: Date | number | string): Date | undefined {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? undefined : date;
}
