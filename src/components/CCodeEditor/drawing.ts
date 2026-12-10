// The code editor's coloured layer. A line drawn as one coloured span a
// token is laid out a run at a time, and Chrome rounds each run up to the
// next 1/64 of a pixel: on a long line of minified JSON the drawing ends a
// pixel or more away from the field's own text over it. In such a browser,
// when it has the CSS Custom Highlight API, a line is one text node, laid
// out as the field's is, and its tokens are coloured by ranges instead.
// Only a token in another face (an italic comment, bold Markdown) keeps its
// spans: a highlight colours, it cannot change the face. A browser that
// lays split text out as whole (Safari) keeps the spans: they are as
// exact there, and a change of a long field's text is slower with ranges.

/**
 * The syntax colours, by the code block's tokens (`--hl-keyword`…): one
 * highlight each, `c-code-editor-<token>`, coloured in the editor's style.
 */
export const HL_TOKENS = [
  'punctuation',
  'keyword',
  'type',
  'string',
  'string-escape',
  'function',
  'number',
  'operator',
  'comment',
  'addition',
  'deletion',
] as const;

export type HlToken = (typeof HL_TOKENS)[number];

/** How hljs.css draws a run under its classes, outer first. */
export interface Look {
  /** The colour token it takes, if any. */
  token?: HlToken;
  /** Drawn in another face than the code: italic, bold. */
  face: boolean;
}

/** A run of a line's text and the hljs classes over it, outer first. */
export interface Run {
  start: number;
  end: number;
  scopes: string[];
}

/** A coloured run of a drawn line, by the text offsets of its line. */
export interface Paint {
  start: number;
  end: number;
  token: HlToken;
}

/** One line as drawn: its HTML and the runs highlights colour. */
export interface DrawnLine {
  html: string;
  paints: Paint[];
}

const ENTITY = /&(?:amp|lt|gt|quot|#x27);/g;
const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#x27;': "'",
};

function escape(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * A line as `highlightLines` writes it, read back into its text and its
 * runs. Every span is hljs's own `<span class="…">`.
 */
export function readLine(html: string): { text: string; runs: Run[] } {
  const stack: string[] = [];
  const runs: Run[] = [];
  let text = '';

  for (const part of html.split(/(<span class="[^"]*">|<\/span>)/)) {
    if (part.startsWith('<span')) {
      stack.push(part.slice(13, -2));
    } else if (part === '</span>') {
      stack.pop();
    } else if (part !== '') {
      const plain = part.replace(ENTITY, (entity) => ENTITIES[entity] ?? '');

      runs.push({
        start: text.length,
        end: text.length + plain.length,
        scopes: [...stack],
      });
      text += plain;
    }
  }

  return { text, runs };
}

/**
 * Lines drawn for highlights: a run in the code's face is plain text, the
 * runs of a line one text node, and coloured by `paints`; a run in another
 * face keeps its spans. `colour` false draws the text alone (disabled).
 * `measure` and `look` read what hljs.css does with a run.
 */
export function drawLines(
  lines: string[],
  {
    colour = true,
    measure = measureLooks,
    look = lookOf,
  }: {
    colour?: boolean;
    measure?: (chains: string[][]) => void;
    look?: (scopes: string[]) => Look;
  } = {},
): DrawnLine[] {
  const read = lines.map(readLine);

  if (!colour) {
    return read.map(({ text }) => ({ html: escape(text), paints: [] }));
  }

  const chains = new Map<string, string[]>();

  for (const { runs } of read) {
    for (const run of runs) {
      if (run.scopes.length) {
        chains.set(key(run.scopes), run.scopes);
      }
    }
  }

  measure([...chains.values()]);

  return read.map(({ text, runs }) => {
    const paints: Paint[] = [];
    let html = '';

    for (const run of runs) {
      const part = escape(text.slice(run.start, run.end));
      const seen = run.scopes.length ? look(run.scopes) : { face: false };

      if (seen.face) {
        html +=
          run.scopes.map((scope) => `<span class="${scope}">`).join('') +
          part +
          '</span>'.repeat(run.scopes.length);
      } else {
        html += part;

        if (seen.token) {
          paints.push({ start: run.start, end: run.end, token: seen.token });
        }
      }
    }

    return { html, paints };
  });
}

// ── What hljs.css does with a run ──
// Read from hljs.css itself, so the colours have one source: the classes
// are set on spans in a hidden `.c-hl`, each token given a colour of its
// own, and the colour and face that come out name the token and the face.
const looks = new Map<string, Look>();

function key(scopes: string[]): string {
  return scopes.join('>');
}

/** The looks of these class chains, measured once each. */
export function measureLooks(chains: string[][]): void {
  const missing = chains.filter((scopes) => !looks.has(key(scopes)));

  if (missing.length === 0) {
    return;
  }

  const host = document.createElement('div');

  host.className = 'c-hl';
  host.setAttribute('aria-hidden', 'true');
  host.style.position = 'absolute';
  host.style.visibility = 'hidden';
  HL_TOKENS.forEach((token, index) =>
    host.style.setProperty(`--hl-${token}`, `rgb(${index + 1}, 0, 0)`),
  );

  const leaves = missing.map((scopes) => {
    let parent: HTMLElement = host;

    for (const scope of scopes) {
      const span = document.createElement('span');

      span.className = scope;
      parent.append(span);
      parent = span;
    }

    return parent;
  });

  document.body.append(host);

  const base = getComputedStyle(host);

  missing.forEach((scopes, index) => {
    const style = getComputedStyle(leaves[index] as HTMLElement);
    const marked = /^rgb\((\d+), 0, 0\)$/.exec(style.color);

    looks.set(key(scopes), {
      token: marked ? HL_TOKENS[Number(marked[1]) - 1] : undefined,
      face:
        style.fontStyle !== base.fontStyle ||
        style.fontWeight !== base.fontWeight,
    });
  });

  host.remove();
}

/** The look of a class chain measured by `measureLooks`. */
export function lookOf(scopes: string[]): Look {
  return looks.get(key(scopes)) ?? { face: false };
}

// ── The highlights ──
// One per name for the whole page, shared by every editor on it: each adds
// its own ranges and takes them away again.
const highlights = new Map<string, Highlight>();

/** The browser draws highlights: `CSS.highlights` and static ranges. */
export function canHighlight(): boolean {
  return (
    typeof CSS !== 'undefined' &&
    'highlights' in CSS &&
    typeof Highlight === 'function' &&
    typeof StaticRange === 'function'
  );
}

let drifts: boolean | undefined;

/**
 * Text split into spans comes out wider than the same text whole: measured
 * once, at a size no run's width rounds evenly at.
 */
export function splitDrifts(): boolean {
  if (drifts === undefined) {
    const host = document.createElement('div');
    const whole = document.createElement('span');
    const split = document.createElement('span');

    host.setAttribute('aria-hidden', 'true');
    host.style.cssText =
      'position: absolute; visibility: hidden; white-space: pre; font: 1.337em monospace';
    whole.textContent = 'a,'.repeat(32);
    whole.textContent.split('').forEach((char) => {
      const run = document.createElement('span');

      run.textContent = char;
      split.append(run);
    });
    host.append(whole, document.createElement('br'), split);
    document.body.append(host);
    drifts =
      Math.abs(
        split.getBoundingClientRect().width -
          whole.getBoundingClientRect().width,
      ) > 0.01;
    host.remove();
  }

  return drifts;
}

/** The page's highlight of this name, made the first time it is asked for. */
export function highlightOf(name: string): Highlight {
  let highlight = highlights.get(name);

  if (!highlight) {
    highlight = new Highlight();
    CSS.highlights.set(name, highlight);
    highlights.set(name, highlight);
  }

  return highlight;
}

/** A range of an element's text, by offsets into its text content. */
export function rangeOf(
  element: Node,
  start: number,
  end: number,
): StaticRange | undefined {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let passed = 0;
  let from: [Node, number] | undefined;

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const length = node.textContent?.length ?? 0;

    if (!from && start < passed + length) {
      from = [node, start - passed];
    }

    if (from && end <= passed + length) {
      return new StaticRange({
        startContainer: from[0],
        startOffset: from[1],
        endContainer: node,
        endOffset: end - passed,
      });
    }

    passed += length;
  }

  return undefined;
}
