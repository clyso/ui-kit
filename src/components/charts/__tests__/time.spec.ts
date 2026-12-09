import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readingTime, timeTicks } from '../time';

const at = (day: number, hour = 0, minute = 0) =>
  new Date(2026, 11, day, hour, minute).getTime();

describe('a time axis', () => {
  it('ticks a day in round hours, the day itself at midnight', () => {
    const ticks = timeTicks(at(9), at(10), 800, 'en-GB');

    expect(ticks.map((t) => t.label)).toEqual([
      '9 Dec',
      '03:00',
      '06:00',
      '09:00',
      '12:00',
      '15:00',
      '18:00',
      '21:00',
      '10 Dec',
    ]);
    expect(new Date(ticks[1].time).getHours()).toBe(3);
  });

  it('reads the hours in the language given', () => {
    const ticks = timeTicks(at(9), at(10), 800, 'en-US');

    expect(ticks[1].label).toBe('3:00 AM');
  });

  it('ticks a week by days, and a short span by minutes', () => {
    expect(timeTicks(at(3), at(10), 800, 'en-GB').map((t) => t.label)).toEqual([
      '3 Dec',
      '4 Dec',
      '5 Dec',
      '6 Dec',
      '7 Dec',
      '8 Dec',
      '9 Dec',
      '10 Dec',
    ]);
    expect(
      timeTicks(at(9, 14), at(9, 15), 800, 'en-GB')
        .map((t) => t.label)
        .slice(0, 3),
    ).toEqual(['14:00', '14:10', '14:20']);
  });

  it('thins the ticks on a narrow axis', () => {
    const wide = timeTicks(at(9), at(10), 800, 'en-GB');
    const narrow = timeTicks(at(9), at(10), 240, 'en-GB');

    expect(narrow.length).toBeLessThan(wide.length);
    expect(narrow.length).toBeGreaterThan(1);
  });

  it('writes a reading’s time with seconds, minutes or the day alone', () => {
    const time = new Date(2026, 11, 9, 14, 5, 30).getTime();

    expect(readingTime(time, 10_000, 'en-GB')).toBe('9 Dec, 14:05:30');
    expect(readingTime(time, 3_600_000, 'en-GB')).toBe('9 Dec, 14:05');
    expect(readingTime(time, 86_400_000, 'en-GB')).toBe('9 Dec 2026');
  });
});

describe('a time axis across a change of daylight saving time', () => {
  const zone = process.env.TZ;

  // Berlin: 25 Oct 2026, 03:00 summer time goes back to 02:00, so 02:00 to
  // 03:00 comes twice; 29 Mar 2026, 02:00 jumps to 03:00. The times are
  // checked, not the labels: a formatter made earlier keeps the zone it was
  // made in.
  beforeAll(() => {
    process.env.TZ = 'Europe/Berlin';
  });

  afterAll(() => {
    if (zone === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = zone;
    }
  });

  const quarters = (from: number, count: number) =>
    Array.from({ length: count }, (_, k) => from + k * 15 * 60_000);

  it('ticks the hour that comes twice, both times', () => {
    // 02:00 summer time (00:00 UTC) to 03:00 winter time (02:00 UTC).
    const from = Date.UTC(2026, 9, 25, 0);
    const ticks = timeTicks(from, Date.UTC(2026, 9, 25, 2), 800, 'en-GB');

    expect(ticks.map((t) => t.time)).toEqual(quarters(from, 9));
  });

  it('ticks a short span inside the repeated hour', () => {
    const from = Date.UTC(2026, 9, 25, 1, 30);

    expect(
      timeTicks(from, from + 120_000, 800, 'en-GB').length,
    ).toBeGreaterThan(2);
  });

  it('ticks the night of the skipped hour once each, in order', () => {
    // Midnight (23:00 UTC) to 05:00 summer time (03:00 UTC): 02:00 to
    // 03:00 never comes.
    const from = Date.UTC(2026, 2, 28, 23);
    const ticks = timeTicks(from, Date.UTC(2026, 2, 29, 3), 800, 'en-GB');

    expect(ticks.map((t) => t.time)).toEqual(
      Array.from({ length: 9 }, (_, k) => from + k * 30 * 60_000),
    );
    expect(ticks.map((t) => new Date(t.time).getHours())).toEqual([
      0, 0, 1, 1, 3, 3, 4, 4, 5,
    ]);
  });
});
