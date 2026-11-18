<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
  } from 'vue';
  import type { TerminalLine } from '../../types/terminal';
  import { parseAnsi, type AnsiSpan } from './ansi';

  interface Props {
    /**
     * What the session shows, oldest first. A string is a line of output;
     * `{ kind: 'command', text }` is typed at the prompt.
     */
    lines: (string | TerminalLine)[];

    /** The title bar: the command or the place ("chorus replicate · ~/clyso"). */
    title?: string;

    /** The prompt before a command. */
    prompt?: string;

    /**
     * A last, empty prompt with a blinking cursor: the session is waiting for
     * the next command.
     */
    cursor?: boolean;

    /**
     * The body's greatest height (px, or any CSS length); past it the output
     * scrolls and stays on the newest line until the operator scrolls up.
     */
    maxHeight?: number | string;

    /**
     * Long lines break, as a terminal wraps them (the default); `false`
     * scrolls them sideways, as the code block and the log do unless told.
     */
    wrap?: boolean;

    /** Accessible name of the output when there is no `title`. */
    label?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    title: undefined,
    prompt: '$',
    cursor: false,
    maxHeight: undefined,
    wrap: true,
    label: 'Terminal output',
  });

  // A line's spans, kept: a stream appends, and the lines already in are
  // not read again.
  let parsed = new Map<string, AnsiSpan[]>();

  function spansOf(text: string): AnsiSpan[] {
    let spans = parsed.get(text);

    if (!spans) {
      spans = parseAnsi(text);
      parsed.set(text, spans);
    }

    return spans;
  }

  const rows = computed(() => {
    const before = parsed;

    parsed = new Map();

    return props.lines.flatMap((line, index) => {
      const item: TerminalLine =
        typeof line === 'string' ? { text: line } : line;
      // Apart from the places, and a number from its text: an id of 1 is
      // neither the second line nor the id '1'.
      const key = JSON.stringify(
        item.id !== undefined ? [typeof item.id, item.id] : ['at', index],
      );
      // A chunk of a stream may hold several lines: each is drawn as one,
      // the prompt on the first.
      const parts = item.text.split(/\r?\n/);

      if (parts.length > 1 && parts.at(-1) === '') {
        parts.pop();
      }

      return parts.map((text, part) => {
        const known = before.get(text);

        if (known) {
          parsed.set(text, known);
        }

        return {
          // The part apart from the id, which may hold any character.
          key: `${key}/${part}`,
          command: item.kind === 'command' && part === 0,
          tone: item.tone,
          spans: spansOf(text),
        };
      });
    });
  });

  const height = computed(() =>
    typeof props.maxHeight === 'number'
      ? `${props.maxHeight}px`
      : props.maxHeight,
  );

  // ── Following the newest line ──
  // On the bottom when a line arrives, it stays there; scrolled up to read,
  // it is left alone.
  const body = ref<HTMLElement | null>(null);
  let pinned = true;

  function onScroll(): void {
    const el = body.value;

    if (el) {
      pinned = el.scrollHeight - el.scrollTop - el.clientHeight <= 4;
    }
  }

  // A tab stop only while there is something to scroll.
  const scrolls = ref(false);

  function toBottom(): void {
    const el = body.value;

    if (!el) {
      return;
    }

    scrolls.value =
      el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth;

    // Nothing to scroll (the output cleared for a new run) is the bottom,
    // though no scroll said so.
    if (!scrolls.value) {
      pinned = true;
    }

    if (pinned) {
      el.scrollTop = el.scrollHeight;
    }
  }

  // Any change, a line rewritten in place too (a progress line), keeps the
  // newest line in view.
  watch([rows, () => props.cursor], () => void nextTick(toBottom));

  let observer: ResizeObserver | undefined;

  onMounted(() => {
    toBottom();

    // A smaller box (a panel resized, a font arriving) keeps the newest line.
    if (typeof ResizeObserver !== 'undefined' && body.value) {
      observer = new ResizeObserver(toBottom);
      observer.observe(body.value);
    }
  });

  onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div class="c-terminal">
    <div
      v-if="title"
      class="c-terminal__head"
    >
      <span
        class="c-terminal__dots"
        aria-hidden="true"
        ><span></span><span></span><span></span
      ></span>
      <span
        class="c-terminal__title"
        :title="title"
        >{{ title }}</span
      >
    </div>

    <div
      ref="body"
      class="c-terminal__body"
      :class="{ 'c-terminal__body--nowrap': !wrap }"
      :style="height ? { maxHeight: height } : undefined"
      role="log"
      aria-live="off"
      :aria-label="title || label"
      :tabindex="scrolls ? 0 : undefined"
      @scroll.passive="onScroll"
    >
      <div
        v-for="row in rows"
        :key="row.key"
        class="c-terminal__line"
        :class="{
          'c-terminal__line--command': row.command,
          [`c-terminal__tone--${row.tone}`]: row.tone,
        }"
      >
        <span
          v-if="row.command"
          class="c-terminal__prompt"
          >{{ `${prompt} ` }}</span
        >
        <!-- An empty line is copied as one. -->
        <br v-if="!row.spans.length && !row.command" />
        <span
          v-for="(span, index) in row.spans"
          :key="index"
          :class="{
            [`c-terminal__tone--${span.tone}`]: span.tone && !row.tone,
            'c-terminal__bold': span.bold,
          }"
          >{{ span.text }}</span
        >
      </div>

      <div
        v-if="cursor"
        class="c-terminal__line c-terminal__line--command"
      >
        <span
          class="c-terminal__prompt"
          aria-hidden="true"
          >{{ `${prompt} ` }}</span
        >
        <span
          class="c-terminal__cursor"
          aria-hidden="true"
        ></span>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .c-terminal {
    box-sizing: border-box;
    min-width: 0;
    overflow: hidden;
    font-family: var(--font-mono);
    color: var(--term-fg);
    background: var(--term-bg);
    border: var(--term-frame);
    border-radius: var(--term-radius);
  }

  .c-terminal__head {
    display: flex;
    gap: 10px;
    align-items: center;
    min-height: var(--codeblock-head-h);
    padding: 0 var(--space-3);
    background: var(--term-head-bg);
    border-bottom: var(--term-rule);
  }

  .c-terminal__dots {
    display: flex;
    flex: none;
    gap: 6px;
  }

  .c-terminal__dots > span {
    width: 10px;
    height: 10px;
    background: var(--term-dot);
    border-radius: 50%;
  }

  .c-terminal__title {
    min-width: 0;
    overflow: hidden;
    font-size: var(--fs-2xs);
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--term-dim);
  }

  .c-terminal__body {
    padding: var(--space-3) 14px;
    overflow: auto;
    font-size: var(--fs-xs);
    line-height: 1.6;
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: 2px solid transparent;
    outline-offset: -2px;
  }

  .c-terminal__body:focus-visible {
    box-shadow: var(--ring-in);
  }

  .c-terminal__line {
    min-height: 1.6em;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
    tab-size: 8;
  }

  .c-terminal__body--nowrap .c-terminal__line {
    width: max-content;
    min-width: 100%;
    overflow-wrap: normal;
    white-space: pre;
  }

  .c-terminal__line--command {
    font-weight: 500;
  }

  .c-terminal__prompt {
    color: var(--term-prompt);
    user-select: none;
  }

  .c-terminal__bold {
    font-weight: 700;
  }

  .c-terminal__tone--ok {
    color: var(--term-ok);
  }

  .c-terminal__tone--warn {
    color: var(--term-warn);
  }

  /* A block drawn around the text, not padding: the columns stay put. */
  .c-terminal__tone--error {
    color: var(--term-error);
    background: var(--term-error-bg);
    box-shadow: 0 0 0 var(--term-error-pad) var(--term-error-bg);
  }

  /* In a coloured line the prompt takes the line's colour: on the error
     block it would vanish in its own. */
  .c-terminal__line[class*='c-terminal__tone--'] .c-terminal__prompt {
    color: inherit;
  }

  .c-terminal__tone--info {
    color: var(--term-info);
  }

  .c-terminal__tone--dim {
    color: var(--term-dim);
  }

  .c-terminal__cursor {
    display: inline-block;
    width: 0.6em;
    height: 1.1em;
    vertical-align: text-bottom;
    background: var(--term-cursor);
    /* Four blinks, then steady: nothing on the page blinks past 5 s. */
    animation: c-terminal-blink 1.1s steps(2) 4;
  }

  @keyframes c-terminal-blink {
    50% {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .c-terminal__cursor {
      animation: none;
    }
  }

  /* Drawn as grounds only, which forced colours take away. */
  @media (forced-colors: active) {
    .c-terminal__tone--error {
      outline: 1px solid CanvasText;
    }

    .c-terminal__cursor,
    .c-terminal__dots > span {
      forced-color-adjust: none;
      background: CanvasText;
    }
  }
</style>
