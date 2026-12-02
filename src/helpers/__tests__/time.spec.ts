import { describe, expect, it } from 'vitest';
import { initialsOf } from '../initials';
import {
  dateFormatter,
  relativeTick,
  relativeTime,
  toDate,
  utcStamp,
} from '../time';

const NOW = Date.UTC(2026, 10, 19, 14, 26, 0);

describe('time', () => {
  it('formats', () => {
    const now = new Date(NOW);

    expect(utcStamp(new Date(NOW), now)).toBe('14:26:00 UTC');
    expect(utcStamp(new Date(NOW - 86_400_000), now)).toBe(
      '2026-11-18 14:26:00 UTC',
    );
    expect(relativeTime(new Date(NOW - 3 * 3600_000), now, 'en')).toBe(
      '3 hours ago',
    );
    expect(relativeTime(new Date(NOW - 5000), now, 'en')).toBe('5 seconds ago');
    // The locale reaches the words: British English spells it out too.
    expect(relativeTime(new Date(NOW - 5 * 60_000), now, 'en-GB')).toBe(
      '5 minutes ago',
    );
  });

  it('never rounds up into the next unit', () => {
    const now = new Date(NOW);
    const at = (seconds: number) =>
      relativeTime(new Date(NOW - seconds * 1000), now, 'en');

    expect(at(3599)).toBe('1 hour ago');
    expect(at(3570)).toBe('1 hour ago');
    expect(at(86_399)).toBe('yesterday');
    expect(at(6.6 * 86_400)).toBe('last week');
    expect(at(355 * 86_400)).toBe('last year');
    expect(at(-30)).toBe('now');
    expect(at(-3590)).toBe('in 1 hour');
  });

  it('survives a language tag the browser does not take', () => {
    const now = new Date(NOW);

    expect(relativeTime(new Date(NOW - 60_000), now, 'en_US')).not.toBe('');
    expect(
      dateFormatter('en_US', { dateStyle: 'medium' }).format(now),
    ).not.toBe('');
    expect(dateFormatter('en', { dateStyle: 'medium' })).toBe(
      dateFormatter('en', { dateStyle: 'medium' }),
    );
  });

  it('moves on less often as a time gets older', () => {
    const now = new Date(NOW);

    expect(relativeTick(new Date(NOW - 5000), now)).toBe(1000);
    expect(relativeTick(new Date(NOW - 600_000), now)).toBe(15_000);
    expect(relativeTick(new Date(NOW - 7200_000), now)).toBe(300_000);
    expect(relativeTick(new Date(NOW - 3 * 86_400_000), now)).toBe(3600_000);
  });

  it('reads a date, or says it is none', () => {
    expect(toDate('2026-11-19T14:26:00Z')?.getTime()).toBe(NOW);
    expect(toDate('just now')).toBeUndefined();
  });
});

describe('initialsOf', () => {
  it('takes the first letters of two words', () => {
    expect(initialsOf('Camila Ortega')).toBe('CO');
    expect(initialsOf('flux-cd')).toBe('FC');
    expect(initialsOf('root')).toBe('R');
    expect(initialsOf('t.weber@example.com')).toBe('TW');
    expect(initialsOf('anna@example.com')).toBe('A');
    expect(initialsOf('  ')).toBe('');
    expect(initialsOf('(ops) "night" team')).toBe('ON');
    expect(initialsOf('Émile Zola')).toBe('ÉZ');
    expect(initialsOf('👩🏽‍💻 Dev')).toBe('D');
    expect(initialsOf('42 crew')).toBe('4C');
    expect(initialsOf('@octocat')).toBe('O');
    expect(initialsOf('ßtefan Öz')).toBe('SÖ');
  });
});
