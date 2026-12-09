// A time axis: round ticks in the browser's time zone, labelled in the
// chart's language, and the time of a reading as a readout shows it.

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

type Unit = 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';

interface Step {
  unit: Unit;
  count: number;
  /** About how long, for spacing: a month is 30 days here. */
  ms: number;
}

const LENGTH: Record<Unit, number> = {
  second: SECOND,
  minute: MINUTE,
  hour: HOUR,
  day: DAY,
  week: 7 * DAY,
  month: 30 * DAY,
  year: 365 * DAY,
};

const STEPS: Step[] = (
  [
    ['second', [1, 2, 5, 10, 15, 30]],
    ['minute', [1, 2, 5, 10, 15, 30]],
    ['hour', [1, 2, 3, 6, 12]],
    ['day', [1, 2]],
    ['week', [1, 2]],
    ['month', [1, 3, 6]],
    ['year', [1, 2, 5, 10, 20, 50, 100]],
  ] as const
).flatMap(([unit, counts]) =>
  counts.map((count) => ({ unit, count, ms: count * LENGTH[unit] })),
);

const formats = new Map<string, Intl.DateTimeFormat>();

// Building a formatter is slow; a chart asks for the same few again.
function formatter(
  locale: string | undefined,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${locale ?? ''}|${JSON.stringify(options)}`;
  let format = formats.get(key);

  if (!format) {
    format = new Intl.DateTimeFormat(locale, options);
    formats.set(key, format);
  }

  return format;
}

const DATE: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };

// A time of day as the language writes it: "14:05" on a 24-hour clock,
// "2:05 PM" on a 12-hour one.
function timeOptions(
  locale: string | undefined,
  seconds = false,
): Intl.DateTimeFormatOptions {
  const cycle = formatter(locale, { hour: 'numeric' }).resolvedOptions()
    .hourCycle;
  const hour = cycle === 'h23' || cycle === 'h24' ? '2-digit' : 'numeric';

  return seconds
    ? { hour, minute: '2-digit', second: '2-digit' }
    : { hour, minute: '2-digit' };
}

function isMidnight(date: Date): boolean {
  return (
    date.getHours() === 0 &&
    date.getMinutes() === 0 &&
    date.getSeconds() === 0 &&
    date.getMilliseconds() === 0
  );
}

/** A tick's label: its time, or the day where a day begins, the month, the year. */
function tickLabel(time: number, step: Step, locale?: string): string {
  const date = new Date(time);
  const { unit } = step;

  if (unit === 'second') {
    return formatter(locale, timeOptions(locale, true)).format(date);
  }

  if (unit === 'minute' || unit === 'hour') {
    return formatter(
      locale,
      isMidnight(date) ? DATE : timeOptions(locale),
    ).format(date);
  }

  if (unit === 'day' || unit === 'week') {
    return formatter(locale, DATE).format(date);
  }

  if (unit === 'month' && date.getMonth() !== 0) {
    return formatter(locale, { month: 'short' }).format(date);
  }

  // A year, and January on an axis of months.
  return formatter(locale, { year: 'numeric' }).format(date);
}

// The start of the local second, minute or hour `time` falls in. Taken
// off the time itself, not set through the local fields: in the hour a
// change of daylight saving time repeats, the fields name the first one.
function floorLocal(time: number, unit: Unit): number {
  const date = new Date(time);
  let floor = time - date.getMilliseconds();

  if (unit !== 'second') {
    floor -= date.getSeconds() * SECOND;
  }

  if (unit === 'hour') {
    floor -= date.getMinutes() * MINUTE;
  }

  return floor;
}

// The field of a local time a step of `unit` counts in.
function fieldOf(date: Date, unit: Unit): number {
  return unit === 'second'
    ? date.getSeconds()
    : unit === 'minute'
      ? date.getMinutes()
      : date.getHours();
}

/** The ticks of `step` from `from` to `to`, at round local times. */
function ticksOf(from: number, to: number, step: Step): number[] {
  const n = step.count;
  const { unit } = step;
  const ticks: number[] = [];

  // Under a day, every second, minute or hour as it passes, kept where its
  // local field is round (d3's way): an hour a change of daylight saving
  // time repeats is ticked twice, one it skips not at all.
  if (unit === 'second' || unit === 'minute' || unit === 'hour') {
    let time = floorLocal(from, unit);

    if (time < from) {
      time = floorLocal(time + LENGTH[unit], unit);
    }

    for (; time <= to; time = floorLocal(time + LENGTH[unit], unit)) {
      if (fieldOf(new Date(time), unit) % n === 0) {
        ticks.push(time);
      }
    }

    return ticks;
  }

  const start = new Date(from);
  const year = start.getFullYear();
  const month = start.getMonth();
  const day = start.getDate();
  let at: (k: number) => Date;

  // A day and longer: the Date constructor carries an overflow into the
  // next field in local time, so a tick stays on a round date.
  switch (unit) {
    case 'day':
      at = (k) => new Date(year, month, day + k * n);
      break;

    case 'week': {
      // Weeks start on Monday, as ISO 8601 has them.
      const monday = day - ((start.getDay() + 6) % 7);

      at = (k) => new Date(year, month, monday + k * 7 * n);
      break;
    }

    case 'month': {
      const first = Math.floor(month / n) * n;

      at = (k) => new Date(year, first + k * n, 1);
      break;
    }

    default: {
      const first = Math.floor(year / n) * n;

      at = (k) => new Date(first + k * n, 0, 1);
    }
  }

  for (let k = 0; k < 1000; k++) {
    const time = at(k).getTime();

    if (time > to) {
      break;
    }

    if (time >= from) {
      ticks.push(time);
    }
  }

  return ticks;
}

/** A tick on a time axis: where, and what it reads. */
export interface TimeTick {
  time: number;
  label: string;
}

/**
 * Round times from `from` to `to` for an axis `width` px wide: the
 * smallest step (1 s … 100 years) whose labels fit with room between
 * them, 96 px apart at least, as the line chart's labels are.
 * `charWidth` is the width of a label's character in px.
 */
export function timeTicks(
  from: number,
  to: number,
  width: number,
  locale?: string,
  charWidth = 6.2,
): TimeTick[] {
  if (!(to > from) || !(width > 0)) {
    // One reading, or one instant: its day and time.
    return Number.isFinite(from)
      ? [
          {
            time: from,
            label: formatter(locale, {
              ...DATE,
              ...timeOptions(locale),
            }).format(from),
          },
        ]
      : [];
  }

  const span = to - from;
  // A label's width at a step: its longest form, a time or a day.
  const roomFor = (step: Step) => {
    const sample = new Date(2026, 11, 28, 22, 58, 58).getTime();
    const longest = Math.max(
      tickLabel(sample, step, locale).length,
      step.unit === 'minute' || step.unit === 'hour'
        ? formatter(locale, DATE).format(sample).length
        : 0,
    );

    return Math.max(96, longest * charWidth + 24);
  };
  const step =
    STEPS.find((each) => (each.ms / span) * width >= roomFor(each)) ??
    STEPS[STEPS.length - 1];

  return ticksOf(from, to, step).map((time) => ({
    time,
    label: tickLabel(time, step, locale),
  }));
}

/**
 * The time of a reading as a readout shows it: the date and the time, with
 * seconds when readings come under a minute apart, the day alone when they
 * come a day apart or more.
 */
export function readingTime(
  time: number,
  spacing: number,
  locale?: string,
): string {
  const options: Intl.DateTimeFormatOptions =
    spacing >= DAY
      ? { year: 'numeric', ...DATE }
      : { ...DATE, ...timeOptions(locale, spacing < MINUTE) };

  return formatter(locale, options).format(new Date(time));
}
