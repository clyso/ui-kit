import { en } from '../i18n/en';
import type { Locale } from '../i18n/types';

/** One key of a shortcut, as it is drawn and as it is read out. */
export interface KeyFace {
  /** What the plate shows: `⌘`, `Ctrl`, `K`, `↵`. */
  glyph: string;
  /** What a screen reader says: `Command`, `Control`, `K`, `Enter`. */
  name: string;
}

export type KeyPlatform = 'mac' | 'other';

/** The words of the keys, as the locale's `kbd` section holds them. */
export type KeyWords = Pick<Locale['kbd'], 'caps' | 'names'>;

/** Apple's order for modifiers, which macOS menus follow: ⌃ ⌥ ⇧ ⌘. */
const MAC_ORDER = ['ctrl', 'alt', 'shift', 'meta'];

const ALIASES: Record<string, string> = {
  cmd: 'meta',
  command: 'meta',
  win: 'meta',
  super: 'meta',
  control: 'ctrl',
  option: 'alt',
  opt: 'alt',
  return: 'enter',
  escape: 'esc',
  del: 'delete',
  arrowup: 'up',
  arrowdown: 'down',
  arrowleft: 'left',
  arrowright: 'right',
  pgup: 'pageup',
  pgdn: 'pagedown',
  plus: '+',
};

/** A table lookup that never reaches `Object.prototype` (`constructor`). */
function lookup<T>(table: Record<string, T>, key: string): T | undefined {
  return Object.prototype.hasOwnProperty.call(table, key)
    ? table[key]
    : undefined;
}

type KeyTable = Record<string, [string, string]>;

/** Keys drawn the same everywhere: [glyph, name]. */
function common({ caps, names }: KeyWords): KeyTable {
  return {
    enter: ['↵', names.enter],
    esc: [caps.esc, names.escape],
    tab: [caps.tab, names.tab],
    space: [caps.space, names.space],
    up: ['↑', names.up],
    down: ['↓', names.down],
    left: ['←', names.left],
    right: ['→', names.right],
    pageup: [caps.pageUp, names.pageUp],
    pagedown: [caps.pageDown, names.pageDown],
    home: [caps.home, names.home],
    end: [caps.end, names.end],
    '+': ['+', names.plus],
    '-': ['-', names.minus],
    '=': ['=', names.equals],
    '/': ['/', names.slash],
    '\\': ['\\', names.backslash],
    '?': ['?', names.questionMark],
    ',': [',', names.comma],
    '.': ['.', names.period],
    ';': [';', names.semicolon],
    "'": ["'", names.quote],
    '`': ['`', names.backquote],
    '[': ['[', names.leftBracket],
    ']': [']', names.rightBracket],
  };
}

function mac({ names }: KeyWords): KeyTable {
  return {
    meta: ['⌘', names.command],
    ctrl: ['⌃', names.control],
    alt: ['⌥', names.option],
    shift: ['⇧', names.shift],
    backspace: ['⌫', names.macDelete],
    delete: ['⌦', names.forwardDelete],
  };
}

function other({ caps, names }: KeyWords): KeyTable {
  return {
    meta: [caps.win, names.windows],
    ctrl: [caps.ctrl, names.control],
    alt: [caps.alt, names.alt],
    shift: [caps.shift, names.shift],
    backspace: [caps.backspace, names.backspace],
    delete: [caps.delete, names.delete],
  };
}

/** The platform the page runs on, for ⌘ against Ctrl. */
export function detectPlatform(): KeyPlatform {
  if (typeof navigator === 'undefined') {
    return 'other';
  }

  const nav = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  const name = nav.userAgentData?.platform ?? nav.platform ?? '';

  return /mac|iphone|ipad|ipod/i.test(name) ? 'mac' : 'other';
}

function normalise(raw: string, platform: KeyPlatform): string {
  const key = raw.trim().toLowerCase();
  const known = lookup(ALIASES, key) ?? key;

  // `mod` is the platform's own: ⌘ on a Mac, Ctrl elsewhere.
  if (known === 'mod') {
    return platform === 'mac' ? 'meta' : 'ctrl';
  }

  return known;
}

function face(
  key: string,
  platform: KeyPlatform,
  raw: string,
  words: KeyWords,
): KeyFace {
  const table = platform === 'mac' ? mac(words) : other(words);
  const found = lookup(table, key) ?? lookup(common(words), key);

  if (found) {
    return { glyph: found[0], name: found[1] };
  }

  if (/^f\d{1,2}$/.test(key)) {
    return { glyph: key.toUpperCase(), name: key.toUpperCase() };
  }

  // A letter is shown as on the key cap; anything else as it was written.
  const shown = /^[a-z]$/.test(key) ? key.toUpperCase() : raw.trim();

  return { glyph: shown, name: shown };
}

/**
 * A shortcut as keys to draw: `mod+k` is ⌘ K on a Mac and Ctrl K elsewhere.
 * `+` joins keys pressed together; a space separates steps pressed one after
 * the other (`g d`). A plus key itself is `plus` (`mod+plus`). `words`
 * are the keys' words, the locale's `kbd` (`useLocale().value.kbd`);
 * left out, English.
 */
export function parseShortcut(
  shortcut: string,
  platform: KeyPlatform,
  words: KeyWords = en.kbd,
): KeyFace[][] {
  return (
    shortcut
      // Spaces round a `+` are a typo, not a step: `mod + k` is `mod+k`.
      .replace(/\s*\+\s*/g, '+')
      .trim()
      .split(/\s+/)
      .map((step) => {
        const parts = step.split('+').filter((part) => part !== '');

        // A `+` with nothing after it is the plus key: `+`, `mod++`.
        if (step.endsWith('+')) {
          parts.push('plus');
        }

        const seen = new Set<string>();
        const keys = parts
          .map((raw) => ({ raw, key: normalise(raw, platform) }))
          // `mod+ctrl+k` on Windows is Ctrl K once, not twice.
          .filter(({ key }) => !seen.has(key) && !!seen.add(key));

        if (platform === 'mac') {
          keys.sort((a, b) => {
            const ia = MAC_ORDER.indexOf(a.key);
            const ib = MAC_ORDER.indexOf(b.key);

            // Modifiers in Apple's order, before every other key.
            return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
          });
        }

        return keys.map(({ key, raw }) => face(key, platform, raw, words));
      })
      .filter((step) => step.length > 0)
  );
}
