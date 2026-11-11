// Days as `YYYY-MM-DD` strings and times as `HH:mm`: compared as text, they
// sort as they should, and no time zone can shift a day under the user.

export interface Month {
  year: number;
  /** 0 for January. */
  month: number;
}

const pad = (value: number, length = 2) => String(value).padStart(length, '0');

export function dayOf(year: number, month: number, day: number): string {
  const date = new Date(Date.UTC(year, month, day));

  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function monthOf(day: string): Month {
  return { year: Number(day.slice(0, 4)), month: Number(day.slice(5, 7)) - 1 };
}

export function addDays(day: string, count: number): string {
  const { year, month } = monthOf(day);

  return dayOf(year, month, Number(day.slice(8, 10)) + count);
}

/** The same day of another month, or that month's last day when it is shorter. */
export function addMonths(day: string, count: number): string {
  const { year, month } = monthOf(day);
  const last = new Date(Date.UTC(year, month + count + 1, 0)).getUTCDate();

  return dayOf(year, month + count, Math.min(Number(day.slice(8, 10)), last));
}

/** 0 for Sunday. */
export function weekdayOf(day: string): number {
  const { year, month } = monthOf(day);

  return new Date(Date.UTC(year, month, Number(day.slice(8, 10)))).getUTCDay();
}

/** Six weeks from the start of the week the month begins in: 42 days. */
export function gridOf(
  { year, month }: Month,
  firstDayOfWeek: number,
): string[] {
  const first = dayOf(year, month, 1);
  const back = (weekdayOf(first) - firstDayOfWeek + 7) % 7;
  const start = addDays(first, -back);

  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

export function parseDay(text: string): string | null {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text.trim());

  if (!match) {
    return null;
  }

  const [year, month, day] = match.slice(1).map(Number) as [
    number,
    number,
    number,
  ];
  const result = dayOf(year, month - 1, day);

  // 2026-02-30 rolls over to March: not a day.
  return Number(result.slice(5, 7)) === month && Number(result.slice(8)) === day
    ? result
    : null;
}

/** `HH:mm`; seconds, which a server's ISO time may carry, are dropped. */
export function parseTime(text: string): string | null {
  const match = /^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(text.trim());

  if (!match) {
    return null;
  }

  const [hours, minutes] = match.slice(1).map(Number) as [number, number];

  return hours < 24 && minutes < 60 ? `${pad(hours)}:${pad(minutes)}` : null;
}

/** Today's day and the time to the minute, in UTC or the browser's zone. */
export function now(utc: boolean): { day: string; time: string } {
  const date = new Date();

  return utc
    ? {
        day: dayOf(
          date.getUTCFullYear(),
          date.getUTCMonth(),
          date.getUTCDate(),
        ),
        time: `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`,
      }
    : {
        day: dayOf(date.getFullYear(), date.getMonth(), date.getDate()),
        time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
      };
}

/** The times of day a step of `step` minutes apart, from midnight. */
export function slotsOf(step: number): string[] {
  const minutes = Math.max(1, Math.round(step));

  return Array.from({ length: Math.ceil(1440 / minutes) }, (_, index) => {
    const total = index * minutes;

    return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
  });
}
