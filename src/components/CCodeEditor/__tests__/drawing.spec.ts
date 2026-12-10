import { describe, expect, it } from 'vitest';
import { drawLines, readLine, type Look } from '../drawing';

const LOOKS: Record<string, Look> = {
  'hljs-attr': { token: 'type', face: false },
  'hljs-string': { token: 'string', face: false },
  'hljs-comment': { token: 'comment', face: true },
};

const options = {
  measure: () => undefined,
  look: (scopes: string[]) => LOOKS[scopes.at(-1) ?? ''] ?? { face: false },
};

describe('readLine', () => {
  it('reads the text back, and the classes over each run', () => {
    const { text, runs } = readLine(
      '<span class="hljs-attr">a</span>: <span class="hljs-string">&quot;&lt;b&gt; &amp; &#x27;c&#x27;&quot;</span>',
    );

    expect(text).toBe(`a: "<b> & 'c'"`);
    expect(runs).toEqual([
      { start: 0, end: 1, scopes: ['hljs-attr'] },
      { start: 1, end: 3, scopes: [] },
      { start: 3, end: 14, scopes: ['hljs-string'] },
    ]);
  });

  it('keeps the classes of nested spans, outer first', () => {
    expect(
      readLine(
        '<span class="hljs-meta">#<span class="hljs-keyword">x</span></span>',
      ).runs,
    ).toEqual([
      { start: 0, end: 1, scopes: ['hljs-meta'] },
      { start: 1, end: 2, scopes: ['hljs-meta', 'hljs-keyword'] },
    ]);
  });
});

describe('drawLines', () => {
  it('draws a line as one text and colours its runs by ranges', () => {
    const [line] = drawLines(
      [
        '<span class="hljs-attr">a</span>: <span class="hljs-string">&lt;b&gt;</span>',
      ],
      options,
    );

    expect(line).toEqual({
      html: 'a: &lt;b&gt;',
      paints: [
        { start: 0, end: 1, token: 'type' },
        { start: 3, end: 6, token: 'string' },
      ],
    });
  });

  it('keeps the spans of a run in another face', () => {
    const [line] = drawLines(
      ['a <span class="hljs-comment"># &lt;b&gt;</span>'],
      options,
    );

    expect(line).toEqual({
      html: 'a <span class="hljs-comment"># &lt;b&gt;</span>',
      paints: [],
    });
  });

  it('draws plain text when it is not coloured', () => {
    expect(
      drawLines(['<span class="hljs-attr">a</span> &amp;'], {
        ...options,
        colour: false,
      }),
    ).toEqual([{ html: 'a &amp;', paints: [] }]);
  });
});
