import { parseDay, parseTime } from './calendar';

// A pattern of the tokens Day.js, Ant and Element use: `YYYY`, `MMMM`
// (September), `MMM` (Sep), `MM`, `M`, `DD`, `D`, `HH`, `H`, `hh`, `h`,
// `mm`, `A` (PM), `a` (pm). Text in brackets is shown as it is: `[at]`.
const TOKEN = /\[[^\]]*\]|YYYY|MMMM|MMM|MM|M|DD|D|HH|H|hh|h|mm|A|a/g;

type Token =
  | { kind: 'literal'; text: string }
  | {
      kind:
        | 'YYYY'
        | 'MMMM'
        | 'MMM'
        | 'MM'
        | 'M'
        | 'DD'
        | 'D'
        | 'HH'
        | 'H'
        | 'hh'
        | 'h'
        | 'mm'
        | 'A'
        | 'a';
    };

const DAY_TOKENS = new Set(['YYYY', 'MMMM', 'MMM', 'MM', 'M', 'DD', 'D']);
const TIME_TOKENS = new Set(['HH', 'H', 'hh', 'h', 'mm', 'A', 'a']);

function tokenize(pattern: string): Token[] {
  const tokens: Token[] = [];
  let at = 0;

  const literal = (text: string) => {
    const last = tokens[tokens.length - 1];

    if (last?.kind === 'literal') {
      last.text += text;
    } else if (text) {
      tokens.push({ kind: 'literal', text });
    }
  };

  for (const match of pattern.matchAll(TOKEN)) {
    literal(pattern.slice(at, match.index));

    const [token] = match;

    if (token.startsWith('[')) {
      literal(token.slice(1, -1));
    } else {
      tokens.push({ kind: token as Exclude<Token['kind'], 'literal'> });
    }

    at = match.index + token.length;
  }

  literal(pattern.slice(at));

  return tokens;
}

const pad = (value: number) => String(value).padStart(2, '0');
const fold = (text: string) => text.toLowerCase().replace(/[.\s]/g, '');
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Shows and reads a day and a time of day by a pattern, in a locale. */
export interface DateTimeFormat {
  /** The value as the pattern writes it; parts the pattern lacks are left out. */
  format: (day: string | null, time: string | null) => string;
  /** Text written by the pattern, as an ISO day and time; `null` if it is not. */
  parse: (text: string) => { day: string | null; time: string | null } | null;
  /** The pattern as a placeholder: `DD.MM.YYYY`. */
  placeholder: string;
  /** How wide the longest value is, in `ch`. */
  width: number;
  /** The time part alone, for the time list and the range's time fields. */
  time: DateTimeFormat | null;
  /** The day part alone, to find a day in text whose time is not done. */
  day: DateTimeFormat | null;
  /**
   * An edit to masked text, as Ant's mask makes it: a digit overwrites the
   * place it is typed at, Backspace and Delete empty a place, and a
   * separator is passed over as soon as the part before it is full. `null`
   * for a pattern with a part of no fixed width (`D`, `MMM`, `h`, `A`).
   */
  mask: ((edit: MaskEdit) => { text: string; caret: number }) | null;
}

/** What changed in a masked field: the text and selection before it, and the edit. */
export interface MaskEdit {
  text: string;
  start: number;
  end: number;
  kind: 'insert' | 'backward' | 'forward';
  data?: string;
}

// The parts a mask can hold: a fixed count of digits each.
const FIXED: Record<string, number> = { YYYY: 4, MM: 2, DD: 2, HH: 2, mm: 2 };

/** The numbers-only pattern a locale writes a day, a time, or both in. */
export function localePattern(
  locale: string | undefined,
  parts: 'date' | 'time' | 'datetime',
): string {
  const sample = new Date(Date.UTC(2026, 8, 24, 14, 5));
  const hour12 =
    new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions()
      .hour12 ?? false;
  const write = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' })
      .formatToParts(sample)
      .map((part) => {
        switch (part.type) {
          case 'year':
            return 'YYYY';

          case 'month':
            return 'MM';

          case 'day':
            return 'DD';

          case 'hour':
            return hour12 ? 'h' : 'HH';

          case 'minute':
            return 'mm';

          case 'dayPeriod':
            return 'A';

          default:
            return `[${part.value}]`;
        }
      })
      .join('');
  const day = write({ year: 'numeric', month: '2-digit', day: '2-digit' });
  const time = write({ hour: 'numeric', minute: '2-digit', hour12 });

  return parts === 'date' ? day : parts === 'time' ? time : `${day} ${time}`;
}

export function createFormat(
  pattern: string,
  locale: string | undefined,
): DateTimeFormat {
  const tokens = tokenize(pattern);
  // `h` without `A` would lose the afternoon: it is read and written as `H`.
  const hasPeriod = tokens.some(
    (token) => token.kind === 'A' || token.kind === 'a',
  );
  const intl = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
  // A month as it stands next to a day: "24 сентября", not "сентябрь".
  const months = (width: 'long' | 'short') => {
    const format = intl({ day: 'numeric', month: width });

    return Array.from({ length: 12 }, (_, month) => {
      const date = new Date(Date.UTC(2026, month, 1));
      const name =
        format.formatToParts(date).find((part) => part.type === 'month')
          ?.value ?? '';

      // A month written as a number next to a day ("11" in 11月8日) is
      // the standalone name instead ("11月").
      return /^\d+$/.test(name) ? intl({ month: width }).format(date) : name;
    });
  };
  const longMonths = months('long');
  const shortMonths = months('short');
  const periods = [0, 12].map(
    (hour) =>
      intl({ hour: 'numeric', hour12: true })
        .formatToParts(new Date(Date.UTC(2026, 0, 1, hour)))
        .find((part) => part.type === 'dayPeriod')?.value ?? '',
  ) as [string, string];

  function write(day: string | null, time: string | null): string {
    const year = day ? Number(day.slice(0, 4)) : 0;
    const month = day ? Number(day.slice(5, 7)) : 0;
    const date = day ? Number(day.slice(8, 10)) : 0;
    const hours = time ? Number(time.slice(0, 2)) : 0;
    const minutes = time ? Number(time.slice(3, 5)) : 0;
    const values: Record<string, string> = {
      YYYY: String(year).padStart(4, '0'),
      MMMM: longMonths[month - 1] ?? '',
      MMM: shortMonths[month - 1] ?? '',
      MM: pad(month),
      M: String(month),
      DD: pad(date),
      D: String(date),
      HH: pad(hours),
      H: String(hours),
      hh: hasPeriod ? pad(hours % 12 || 12) : pad(hours),
      h: hasPeriod ? String(hours % 12 || 12) : String(hours),
      mm: pad(minutes),
      A: periods[hours < 12 ? 0 : 1],
      a: periods[hours < 12 ? 0 : 1].toLowerCase(),
    };

    return tokens
      .filter(
        (token) =>
          token.kind === 'literal' ||
          (DAY_TOKENS.has(token.kind) ? !!day : !!time),
      )
      .map((token) =>
        token.kind === 'literal' ? token.text : (values[token.kind] ?? ''),
      )
      .join('')
      .trim();
  }

  // A month or AM as the locale writes it, digits and spaces included
  // ("9月", "p. m."), or a run of letters for a name begun ("sep").
  const words = (names: string[]) =>
    [...names]
      .filter(Boolean)
      .sort((a, b) => b.length - a.length)
      .map((name) =>
        name
          .split(/\s+/)
          .map((piece) => escape(piece))
          .join('\\s*'),
      )
      .concat('[^\\d\\s,]+')
      .join('|');

  // Numbers are read as numbers, words (a month, AM) as a run of letters
  // matched against the locale's names, with or without their dots.
  const source = tokens
    .map((token) => {
      switch (token.kind) {
        case 'literal':
          return token.text
            .split(/\s+/)
            .map((piece) => escape(piece))
            .join('\\s*');

        case 'YYYY':
          return '(\\d{4})';

        case 'MMMM':

        case 'MMM':
          return `(${words([...longMonths, ...shortMonths])})`;

        case 'A':

        case 'a':
          return `(${words(periods)})`;

        case 'mm':
          return '(\\d{2})';

        default:
          return '(\\d{1,2})';
      }
    })
    .join('');
  const reader = new RegExp(`^\\s*${source}\\s*$`, 'i');
  const fields = tokens.filter((token) => token.kind !== 'literal');
  const hasDay = fields.some((token) => DAY_TOKENS.has(token.kind));
  const hasTime = fields.some((token) => TIME_TOKENS.has(token.kind));

  function parse(text: string) {
    const match = reader.exec(text.trim());

    if (!match) {
      return null;
    }

    let year = NaN;
    let month = NaN;
    let date = NaN;
    let hours = NaN;
    let minutes = NaN;
    let period: number | null = null;

    for (const [index, token] of fields.entries()) {
      const value = match[index + 1] ?? '';

      switch (token.kind) {
        case 'YYYY':
          year = Number(value);
          break;

        case 'MMMM':

        case 'MMM': {
          const name = fold(value);
          // A full name, the short one, or the start of one: "sep", "сент".
          const exact = [longMonths, shortMonths]
            .map((list) => list.findIndex((each) => fold(each) === name))
            .find((each) => each >= 0);
          const starts = longMonths.filter((each) =>
            fold(each).startsWith(name),
          );
          const at =
            exact ??
            (name.length >= 3 && starts.length === 1
              ? longMonths.indexOf(starts[0] ?? '')
              : undefined);

          month = at === undefined ? NaN : at + 1;
          break;
        }

        case 'MM':

        case 'M':
          month = Number(value);
          break;

        case 'DD':

        case 'D':
          date = Number(value);
          break;

        case 'HH':

        case 'H':
          hours = Number(value);
          break;

        case 'hh':

        case 'h':
          hours = Number(value);
          period = hasPeriod ? (period ?? 0) : null;
          break;

        case 'mm':
          minutes = Number(value);
          break;

        case 'A':

        case 'a': {
          const at = periods.findIndex((each) => fold(each) === fold(value));

          if (at < 0) {
            return null;
          }

          period = at;
          break;
        }

        default:
      }
    }

    if (period !== null) {
      if (hours < 1 || hours > 12) {
        return null;
      }

      hours = (hours % 12) + period * 12;
    }

    const day = hasDay ? parseDay(`${year}-${month}-${date}`) : null;
    const time = hasTime ? parseTime(`${hours}:${pad(minutes)}`) : null;

    return (hasDay && !day) || (hasTime && !time) ? null : { day, time };
  }

  // The run of tokens from the first of a kind to its last: the time part
  // of `D MMM YYYY HH:mm`, or the day part of `HH:mm DD.MM.YYYY`.
  function partPattern(kinds: Set<string>): string | null {
    const at = tokens
      .map((token, index) => (kinds.has(token.kind) ? index : -1))
      .filter((index) => index >= 0);

    return at.length === 0
      ? null
      : tokens
          .slice(at[0], (at[at.length - 1] ?? 0) + 1)
          .map((token) =>
            token.kind === 'literal' ? `[${token.text}]` : token.kind,
          )
          .join('');
  }

  const timePattern = hasDay && hasTime ? partPattern(TIME_TOKENS) : null;
  const dayPattern = hasDay && hasTime ? partPattern(DAY_TOKENS) : null;

  const longest = longMonths.reduce((a, b) => (b.length > a.length ? b : a));
  const sample = write('2026-12-28', '22:55').replace(
    longMonths[11] ?? '',
    longest,
  );

  const maskable = fields.every((token) => token.kind in FIXED);
  const template = tokens
    .map((token) => (token.kind === 'literal' ? token.text : token.kind))
    .join('');
  // Where each digit goes in the template.
  const places: number[] = [];

  tokens.reduce((at, token) => {
    const length =
      token.kind === 'literal' ? token.text.length : token.kind.length;

    if (token.kind !== 'literal') {
      places.push(...Array.from({ length }, (_, index) => at + index));
    }

    return at + length;
  }, 0);

  function maskEdit({ text, start, end, kind, data = '' }: MaskEdit) {
    const digits = places.map((place) =>
      /\d/.test(text[place] ?? '') ? (text[place] as string) : null,
    );
    const nextAt = (caret: number) => {
      const at = places.findIndex((place) => place >= caret);

      return at < 0 ? places.length : at;
    };
    let caret = start;

    // A selection is emptied first, whatever the edit.
    for (let at = nextAt(start); at < nextAt(end); at += 1) {
      digits[at] = null;
    }

    if (kind === 'insert') {
      let at = nextAt(start);

      for (const digit of data.replace(/\D/g, '')) {
        if (at >= places.length) {
          break;
        }

        digits[at] = digit;
        at += 1;
      }

      caret =
        at < places.length
          ? (places[at] ?? 0)
          : (places[places.length - 1] ?? 0) + 1;
    } else if (start === end && kind === 'backward') {
      const before = places.filter((place) => place < start).length - 1;

      if (before >= 0) {
        digits[before] = null;
        caret = places[before] ?? 0;
      }
    } else if (start === end) {
      const after = nextAt(start);

      if (after < places.length) {
        digits[after] = null;
      }
    }

    // The text runs to the last digit, and past the separator after it
    // when its part is full; an emptied place in between keeps its letter.
    const last = digits.reduce<number>(
      (found, digit, at) => (digit === null ? found : at),
      -1,
    );

    if (last < 0) {
      return { text: '', caret: 0 };
    }

    let stop = (places[last] ?? 0) + 1;

    while (stop < template.length && !places.includes(stop)) {
      stop += 1;
    }

    const out = Array.from(template.slice(0, stop), (letter, index) => {
      const at = places.indexOf(index);

      return at < 0 ? letter : (digits[at] ?? letter);
    }).join('');

    return { text: out, caret: Math.min(caret, out.length) };
  }

  return {
    mask: maskable ? maskEdit : null,
    format: write,
    parse,
    placeholder: tokens
      .map((token) => (token.kind === 'literal' ? token.text : token.kind))
      .join(''),
    width: sample.length + 1,
    time: timePattern ? createFormat(timePattern, locale) : null,
    day: dayPattern ? createFormat(dayPattern, locale) : null,
  };
}
