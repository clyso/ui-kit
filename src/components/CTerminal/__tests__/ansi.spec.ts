import { describe, expect, it } from 'vitest';
import { parseAnsi } from '../ansi';

describe('parseAnsi', () => {
  it('turns colour codes into tones', () => {
    expect(parseAnsi('a \u001b[32mok\u001b[0m b')).toEqual([
      { text: 'a ' },
      { text: 'ok', tone: 'ok' },
      { text: ' b' },
    ]);
  });

  it('reads bold, faint, bright colours and resets', () => {
    expect(parseAnsi('\u001b[1;91mX\u001b[22mY\u001b[39mZ\u001b[2mq')).toEqual([
      { text: 'X', tone: 'error', bold: true },
      { text: 'Y', tone: 'error' },
      { text: 'Z' },
      { text: 'q', tone: 'dim' },
    ]);
  });

  it('skips 256 and true colours whole', () => {
    expect(parseAnsi('\u001b[38;5;32mA\u001b[38;2;1;2;33mB')).toEqual([
      { text: 'AB' },
    ]);
  });

  it('drops other escapes and control characters', () => {
    expect(
      parseAnsi('\u001b[2K\u001b]0;title\u0007done\r\u001b[?25l!\u0008'),
    ).toEqual([{ text: '!one' }]);
  });

  it('keeps tabs', () => {
    expect(parseAnsi('a\tb')).toEqual([{ text: 'a\tb' }]);
  });

  it('keeps a progress line’s last state', () => {
    expect(parseAnsi('50%\r60%')).toEqual([{ text: '60%' }]);
    expect(parseAnsi('abc\b\bX')).toEqual([{ text: 'aXc' }]);
  });

  it('drops short escapes and every CSI form', () => {
    expect(parseAnsi('\u001b[1mA\u001b(B\u001b[mB')).toEqual([
      { text: 'A', bold: true },
      { text: 'B' },
    ]);
    expect(parseAnsi('\u001b7x\u001b8\u001b=\u001b)0y')).toEqual([
      { text: 'xy' },
    ]);
    expect(
      parseAnsi('\u001b[38:5:196mX\u001b[4:3m\u001b[>4;2m\u001b[2 qY'),
    ).toEqual([{ text: 'XY' }]);
    expect(parseAnsi('\u001bPtmux;p\u001b\\Z\u009b32mW')).toEqual([
      { text: 'Z' },
      { text: 'W', tone: 'ok' },
    ]);
  });

  it('hides concealed text', () => {
    expect(parseAnsi('a\u001b[8mpw\u001b[28mb')).toEqual([{ text: 'a  b' }]);
  });

  it('erases and moves as a progress bar does', () => {
    expect(parseAnsi('Downloading 100%\rDone\u001b[K')).toEqual([
      { text: 'Done' },
    ]);
    expect(
      parseAnsi('\u001b[2K\u001b[1Gprogress 10%\u001b[2K\u001b[1Gprogress 20%'),
    ).toEqual([{ text: 'progress 20%' }]);
    expect(parseAnsi('abc\u001b[2DX\u001b[5CY')).toEqual([
      { text: 'aXc    Y' },
    ]);
  });

  it('drops 8-bit string commands', () => {
    expect(parseAnsi('\u009d0;title\u0007hello')).toEqual([{ text: 'hello' }]);
    expect(parseAnsi('\u0090qpayload\u009cafter')).toEqual([{ text: 'after' }]);
    expect(parseAnsi('\u001b]0;title\u009chello')).toEqual([{ text: 'hello' }]);
  });

  it('counts a letter with its accents, and an emoji, as one column', () => {
    expect(parseAnsi('cafe\u0301\rcafe')).toEqual([{ text: 'cafe' }]);
    expect(parseAnsi('e\u0301\bX')).toEqual([{ text: 'X' }]);
    expect(parseAnsi('👩‍💻x\rA')).toEqual([{ text: 'Ax' }]);
  });

  it('drops a stray 8-bit opener, a cut-off CSI and line separators', () => {
    expect(parseAnsi('x\u0090 rest')).toEqual([{ text: 'x rest' }]);
    expect(parseAnsi('a\u001b[31')).toEqual([{ text: 'a' }]);
    expect(parseAnsi('a\u2028b')).toEqual([{ text: 'ab' }]);
  });
});
