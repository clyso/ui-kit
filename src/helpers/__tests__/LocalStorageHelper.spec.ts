import { afterEach, describe, expect, it, vi } from 'vitest';
import LocalStorageHelper from '../LocalStorageHelper';

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('LocalStorageHelper', () => {
  it.each([
    ['a string of digits', '007'],
    ['a string that reads as a boolean', 'true'],
    ['a string with brackets', 'Report [draft]'],
    ['a string that reads as JSON', '[1, 2]'],
    ['an empty string', ''],
    ['zero', 0],
    ['a negative number', -1],
    ['a fraction', 1.5],
    ['false', false],
    ['null', null],
    ['an object', { columns: ['name', 'size'], wrap: true }],
    ['an array', [3, 'a']],
  ])('gives back %s as it was set', (_, value) => {
    LocalStorageHelper.set('key', value);

    expect(LocalStorageHelper.get('key')).toEqual(value);
  });

  it('reads a value written as plain text as that text', () => {
    localStorage.setItem('theme', 'dark');

    expect(LocalStorageHelper.get('theme')).toBe('dark');
  });

  it('gives null for a key never set, and after remove', () => {
    expect(LocalStorageHelper.get('key')).toBeNull();

    LocalStorageHelper.set('key', 'x');
    LocalStorageHelper.remove('key');

    expect(LocalStorageHelper.get('key')).toBeNull();
  });

  it('removes the value when set to undefined, never storing "undefined"', () => {
    LocalStorageHelper.set('key', 'x');
    LocalStorageHelper.set('key', undefined);

    expect(localStorage.getItem('key')).toBeNull();
  });

  it('does not throw when storage is out of reach', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });

    expect(LocalStorageHelper.get('key')).toBeNull();
    expect(() => LocalStorageHelper.set('key', 1)).not.toThrow();
  });
});
