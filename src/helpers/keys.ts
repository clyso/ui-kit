/** One key of a shortcut, as it is drawn and as it is read out. */
export interface KeyFace {
  /** What the plate shows: `⌘`, `Ctrl`, `K`, `↵`. */
  glyph: string;
  /** What a screen reader says: `Command`, `Control`, `K`, `Enter`. */
  name: string;
}

export type KeyPlatform = 'mac' | 'other';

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

/** Keys drawn the same everywhere: [glyph, name]. */
const COMMON: Record<string, [string, string]> = {
  enter: ['↵', 'Enter'],
  esc: ['Esc', 'Escape'],
  tab: ['Tab', 'Tab'],
  space: ['Space', 'Space'],
  up: ['↑', 'Up arrow'],
  down: ['↓', 'Down arrow'],
  left: ['←', 'Left arrow'],
  right: ['→', 'Right arrow'],
  pageup: ['PgUp', 'Page up'],
  pagedown: ['PgDn', 'Page down'],
  home: ['Home', 'Home'],
  end: ['End', 'End'],
  '+': ['+', 'Plus'],
  '-': ['-', 'Minus'],
  '=': ['=', 'Equals'],
  '/': ['/', 'Slash'],
  '\\': ['\\', 'Backslash'],
  '?': ['?', 'Question mark'],
  ',': [',', 'Comma'],
  '.': ['.', 'Period'],
  ';': [';', 'Semicolon'],
  "'": ["'", 'Quote'],
  '`': ['`', 'Backquote'],
  '[': ['[', 'Left bracket'],
  ']': [']', 'Right bracket'],
};

/** A table lookup that never reaches `Object.prototype` (`constructor`). */
function lookup<T>(table: Record<string, T>, key: string): T | undefined {
  return Object.prototype.hasOwnProperty.call(table, key)
    ? table[key]
    : undefined;
}

const MAC: Record<string, [string, string]> = {
  meta: ['⌘', 'Command'],
  ctrl: ['⌃', 'Control'],
  alt: ['⌥', 'Option'],
  shift: ['⇧', 'Shift'],
  backspace: ['⌫', 'Delete'],
  delete: ['⌦', 'Forward delete'],
};

const OTHER: Record<string, [string, string]> = {
  meta: ['Win', 'Windows'],
  ctrl: ['Ctrl', 'Control'],
  alt: ['Alt', 'Alt'],
  shift: ['Shift', 'Shift'],
  backspace: ['Backspace', 'Backspace'],
  delete: ['Del', 'Delete'],
};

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

function face(key: string, platform: KeyPlatform, raw: string): KeyFace {
  const table = platform === 'mac' ? MAC : OTHER;
  const found = lookup(table, key) ?? lookup(COMMON, key);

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
 * the other (`g d`). A plus key itself is `plus` (`mod+plus`).
 */
export function parseShortcut(
  shortcut: string,
  platform: KeyPlatform,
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

        return keys.map(({ key, raw }) => face(key, platform, raw));
      })
      .filter((step) => step.length > 0)
  );
}
