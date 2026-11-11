import { describe, expect, it } from 'vitest';
import {
  addDays,
  addMonths,
  gridOf,
  parseDay,
  parseTime,
  slotsOf,
} from '../calendar';
import { createFormat, localePattern } from '../format';

describe('calendar', () => {
  it('lays out six weeks from the week the month starts in', () => {
    const grid = gridOf({ year: 2026, month: 8 }, 1);

    expect(grid).toHaveLength(42);
    expect(grid[0]).toBe('2026-08-31');
    expect(grid[1]).toBe('2026-09-01');
    expect(gridOf({ year: 2026, month: 8 }, 0)[0]).toBe('2026-08-30');
  });

  it('moves by days and months across their ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-03-15', -12)).toBe('2025-03-15');
  });

  it('reads only real days and times', () => {
    expect(parseDay('2026-3-5')).toBe('2026-03-05');
    expect(parseDay('2026-02-30')).toBeNull();
    expect(parseDay('24.09.2026')).toBeNull();
    expect(parseTime('9:05')).toBe('09:05');
    expect(parseTime('24:00')).toBeNull();
  });

  it('lists the times a step apart', () => {
    expect(slotsOf(30)).toHaveLength(48);
    expect(slotsOf(45).slice(0, 3)).toEqual(['00:00', '00:45', '01:30']);
  });
});

describe('format', () => {
  it('writes and reads a pattern with month names', () => {
    const format = createFormat('D MMM YYYY', 'en-GB');

    expect(format.format('2026-09-24', null)).toBe('24 Sept 2026');
    expect(format.parse('24 sep 2026')).toEqual({
      day: '2026-09-24',
      time: null,
    });
    expect(format.parse('24 September 2026')?.day).toBe('2026-09-24');
    expect(format.parse('31 Feb 2026')).toBeNull();
  });

  it('writes and reads twelve hours', () => {
    const format = createFormat('MMM D, YYYY h:mm A', 'en-US');

    expect(format.format('2026-09-24', '14:05')).toBe('Sep 24, 2026 2:05 PM');
    expect(format.parse('Sep 24, 2026 12:30 am')?.time).toBe('00:30');
    expect(format.time?.format(null, '09:00')).toBe('9:00 AM');
  });

  it('follows a locale’s numbers', () => {
    expect(localePattern('ru', 'datetime')).toBe('DD[.]MM[.]YYYY HH[:]mm');
    expect(localePattern('en-US', 'date')).toBe('MM[/]DD[/]YYYY');

    const format = createFormat(localePattern('de', 'date'), 'de');

    expect(format.format('2026-09-04', null)).toBe('04.09.2026');
    expect(format.parse('4.9.2026')?.day).toBe('2026-09-04');
    expect(format.placeholder).toBe('DD.MM.YYYY');
  });

  it('keeps text in brackets', () => {
    const format = createFormat('D MMMM [at] HH:mm', 'en');

    expect(format.format('2026-09-24', '14:00')).toBe('24 September at 14:00');
  });

  it('masks only a pattern of fixed-width numbers, overwriting', () => {
    const mask = createFormat('DD.MM.YYYY HH:mm', 'de').mask!;
    const type = (text: string, at: number, data: string, end = at) =>
      mask({ text, start: at, end, kind: 'insert', data });

    expect(type('', 0, '240920261405')).toEqual({
      text: '24.09.2026 14:05',
      caret: 16,
    });
    // A full part puts its separator in, the caret past it; the year's
    // is a space here, as the time follows it.
    expect(type('2', 1, '4')).toEqual({ text: '24.', caret: 3 });
    expect(type('24.09.202', 9, '6').text).toBe('24.09.2026 ');
  });

  it('edits a masked day in place', () => {
    const mask = createFormat('DD.MM.YYYY', 'de').mask!;
    const type = (text: string, at: number, data: string, end = at) =>
      mask({ text, start: at, end, kind: 'insert', data });

    // A digit in the middle overwrites; the rest stays where it is.
    expect(type('24.09.2026', 3, '1')).toEqual({
      text: '24.19.2026',
      caret: 4,
    });
    // Over a selection: the month is replaced, the year kept.
    expect(type('24.09.2026', 3, '10', 5)).toEqual({
      text: '24.10.2026',
      caret: 6,
    });
    // Backspace past the dot empties the 4; Delete before it the 0.
    expect(
      mask({ text: '24.09.2026', start: 3, end: 3, kind: 'backward' }),
    ).toEqual({ text: '2D.09.2026', caret: 1 });
    expect(
      mask({ text: '24.09.2026', start: 2, end: 2, kind: 'forward' }),
    ).toEqual({ text: '24.M9.2026', caret: 2 });
    // Select all and type over it.
    expect(type('24.09.2026', 0, '05102026', 10).text).toBe('05.10.2026');
    expect(createFormat('D MMM YYYY', 'en').mask).toBeNull();
  });

  it('reads h without A as 24 hours, not as the morning', () => {
    const format = createFormat('h:mm', 'en');

    expect(format.format(null, '14:00')).toBe('14:00');
    expect(format.parse('14:05')?.time).toBe('14:05');
  });

  it('finds the day part of a time-first pattern', () => {
    const format = createFormat('HH:mm DD.MM.YYYY', 'de');

    expect(format.day?.parse('03.03.2027')?.day).toBe('2027-03-03');
  });

  it('writes a month the way the locale does', () => {
    expect(createFormat('MMMM', 'ja').format('2026-11-08', null)).toBe('11月');
  });

  it('reads back month names with digits and AM with spaces', () => {
    const ja = createFormat('D MMM YYYY', 'ja');

    expect(ja.parse(ja.format('2026-09-24', null))?.day).toBe('2026-09-24');

    const es = createFormat('h:mm A', 'es-ES');

    expect(es.parse(es.format(null, '15:15'))?.time).toBe('15:15');
  });

  it('pads a year before 1000', () => {
    const format = createFormat('YYYY-MM-DD', 'en');

    expect(format.format('0999-01-01', null)).toBe('0999-01-01');
  });
});
