import type { TerminalTone } from '../../types/terminal';

/** A stretch of text in one style. */
export interface AnsiSpan {
  text: string;
  tone?: TerminalTone;
  bold?: boolean;
}

// The eight colours, and their bright twins, as the design system's tones:
// a terminal's own palette is not ours, its meaning is.
const COLOUR: Record<number, TerminalTone | undefined> = {
  30: undefined,
  31: 'error',
  32: 'ok',
  33: 'warn',
  34: 'info',
  35: 'info',
  36: 'info',
  37: undefined,
  90: 'dim',
  91: 'error',
  92: 'ok',
  93: 'warn',
  94: 'info',
  95: 'info',
  96: 'info',
  97: undefined,
};

// Every escape sequence (ECMA-48): CSI, 7- or 8-bit, with its parameters,
// intermediates and final byte; the string commands (OSC, DCS, SOS, PM, APC:
// titles, links, tmux and image payloads) up to BEL or ST (an 8-bit one
// only when ended; alone it is a stray character); a CSI cut off at the
// line's end; and the short
// escapes, with or without intermediates (`ESC ( B`, `ESC 7`, `ESC =`).
const ESCAPE =
  // oxlint-disable-next-line no-control-regex
  /(?:\u001b\[|\u009b)([0-?]*)([ -/]*)([@-~])|\u001b[\]PX^_][^\u0007\u001b\u009c]*(?:\u0007|\u001b\\|\u009c)?|[\u0090\u0098\u009d-\u009f][^\u0007\u001b\u009c]*(?:\u0007|\u001b\\|\u009c)|(?:\u001b\[|\u009b)[0-?]*[ -/]*$|\u001b[ -/]*[0-~]?/g;

// oxlint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000a-\u001f\u007f-\u009f\u2028\u2029]/;

// A character as the eye counts it: a letter with its accents, an emoji
// joined of several, one column for the cursor.
const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : undefined;

function graphemes(text: string): Iterable<string> {
  return segmenter
    ? Array.from(segmenter.segment(text), (part) => part.segment)
    : text;
}

interface Cell {
  ch: string;
  tone?: TerminalTone;
  bold?: boolean;
}

/**
 * The line as a terminal would leave it on screen: colour codes become
 * tones, a carriage return goes back to the line's start and a backspace one
 * character, each overwriting what is there (a progress bar shows its last
 * state); any other escape is dropped. Each line is read alone: a colour is
 * not carried over to the next.
 */
export function parseAnsi(input: string): AnsiSpan[] {
  const cells: (Cell | undefined)[] = [];
  let at = 0;
  let tone: TerminalTone | undefined;
  let faint = false;
  let bold = false;
  let hidden = false;
  let last = 0;

  const print = (text: string) => {
    for (const ch of graphemes(text)) {
      if (ch === '\r' || ch === '\r\n') {
        at = 0;
      } else if (ch === '\b') {
        at = Math.max(0, at - 1);
      } else if (!CONTROL.test(ch[0])) {
        // Concealed text is blank, in no colour.
        const shown = hidden
          ? undefined
          : (tone ?? (faint ? 'dim' : undefined));

        cells[at] = {
          ch: hidden ? ' ' : ch,
          ...(shown ? { tone: shown } : {}),
          ...(bold ? { bold: true } : {}),
        };
        at++;
      }
    }
  };

  for (const match of input.matchAll(ESCAPE)) {
    print(input.slice(last, match.index));
    last = match.index + match[0].length;

    // Only plain sequences (no private marker, no intermediates) count.
    if (match[3] === undefined || match[2] || /[<=>?]/.test(match[1] ?? '')) {
      continue;
    }

    const n = Number.parseInt(match[1] ?? '', 10);

    // A progress bar's moves: erase in line, column, forward, back.
    if (match[3] === 'K') {
      if (!n) {
        cells.length = Math.min(cells.length, at);
      } else if (n === 1) {
        for (let i = 0; i <= at && i < cells.length; i++) {
          cells[i] = undefined;
        }
      } else if (n === 2) {
        cells.length = 0;
      }

      continue;
    }

    if (match[3] === 'G') {
      at = Math.max(0, (n || 1) - 1);
      continue;
    }

    if (match[3] === 'C' || match[3] === 'D') {
      at = Math.max(0, at + (match[3] === 'C' ? 1 : -1) * (n || 1));
      continue;
    }

    if (match[3] !== 'm') {
      continue;
    }

    const groups = (match[1] || '0').split(';');

    for (let i = 0; i < groups.length; i++) {
      // A colon group (`38:5:196`, `4:3`) is one attribute: none of ours.
      if (groups[i].includes(':')) {
        continue;
      }

      const code = Number(groups[i] || 0);

      if (code === 0) {
        tone = undefined;
        faint = false;
        bold = false;
        hidden = false;
      } else if (code === 1) {
        bold = true;
      } else if (code === 2) {
        faint = true;
      } else if (code === 8) {
        hidden = true;
      } else if (code === 22) {
        bold = false;
        faint = false;
      } else if (code === 28) {
        hidden = false;
      } else if (code === 39) {
        tone = undefined;
      } else if (code in COLOUR) {
        tone = COLOUR[code];
      } else if (code === 38 || code === 48 || code === 58) {
        // 256 colours (5;n) or true colour (2;r;g;b): no tone of ours, so
        // skipped whole rather than misread as other codes.
        const kind = Number(groups[i + 1]);

        i += kind === 5 ? 2 : kind === 2 ? 4 : 0;
      }
    }
  }

  print(input.slice(last));

  const spans: AnsiSpan[] = [];

  for (const cell of cells) {
    // A gap left by moving past the end reads as a space.
    const { ch, tone: t, bold: b } = cell ?? { ch: ' ' };
    const prev = spans.at(-1);

    if (prev && prev.tone === t && prev.bold === b) {
      prev.text += ch;
    } else {
      spans.push({
        text: ch,
        ...(t ? { tone: t } : {}),
        ...(b ? { bold: true } : {}),
      });
    }
  }

  return spans;
}
