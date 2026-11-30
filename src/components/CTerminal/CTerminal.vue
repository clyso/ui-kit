<script setup lang="ts">
  import type { FitAddon } from '@xterm/addon-fit';
  import type { SearchAddon } from '@xterm/addon-search';
  import type { ITheme, Terminal } from '@xterm/xterm';
  import '@xterm/xterm/css/xterm.css';
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    useId,
    watch,
  } from 'vue';
  import CButton from '../CButton/CButton.vue';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import CCopyButton from '../CCopyButton/CCopyButton.vue';
  import CInput from '../CInput/CInput.vue';
  import CKbd from '../CKbd/CKbd.vue';
  import CText from '../CText/CText.vue';
  import type {
    TerminalConnection,
    TerminalLabels,
    TerminalLine,
    TerminalRunHandler,
    TerminalRunResult,
    TerminalTone,
  } from '../../types/terminal';
  import { LineEditor } from './lineEditor';
  import { loadXterm } from './xterm';

  const LABELS: TerminalLabels = {
    search: 'Search the output',
    previous: 'Previous match',
    next: 'Next match',
    closeSearch: 'Close the search',
    matches: (current, total) => `${current} of ${total}`,
    noMatches: 'No matches',
    copy: 'Copy the output',
    copied: 'Copied',
    copyFailed: 'Couldn’t copy',
    download: 'Download the output',
    clear: 'Clear',
    latest: 'Latest',
    leave: 'Esc, then Tab, leaves the terminal',
  };

  interface Props {
    /**
     * Output to show, oldest first: a string is a line as a CLI prints it,
     * `{ type: 'command', text }` a command typed at the prompt. Lines added
     * at the end are printed as they come; any other change prints them
     * again. With `interactive`, they come before the first prompt.
     */
    lines?: (string | TerminalLine)[];

    /** The title bar: the command or the place ("ceph · stockholm-1"). */
    title?: string;

    /** The prompt before a command. */
    prompt?: string;

    /**
     * The user types at a prompt: Enter runs the command through `run`,
     * ↑ and ↓ go through the commands run before, Ctrl+C stops the running
     * one, Ctrl+L clears the screen, Tab completes through `complete`.
     */
    interactive?: boolean;

    /**
     * Runs a command typed at the prompt (with `interactive`). Return its
     * output — a string or lines — or a promise of it; while the promise is
     * pending the prompt waits. `context.write` prints output as it arrives;
     * `context.signal` is aborted by Ctrl+C.
     */
    run?: TerminalRunHandler;

    /**
     * Tab at the prompt: the whole commands that could finish what is typed
     * before the caret ("ceph osd t" → `['ceph osd tree', 'ceph osd tier']`).
     * One fills the line; several are listed under it. Tab no longer
     * leaves the terminal then: Esc, then Tab, does, and says so.
     */
    complete?: (input: string) => string[];

    /**
     * A live shell on a server: every key goes to it and it prints all the
     * output, its prompt and the echo of the keys included. Takes the place
     * of `interactive`, `run` and `lines`. Tab goes to the shell: Esc, then
     * Tab, leaves the terminal, and says so.
     */
    connection?: TerminalConnection;

    /**
     * A fixed height in lines. Left out, the terminal grows with its output
     * up to `maxRows`, then scrolls; with a `connection`, it is `maxRows`.
     */
    rows?: number;

    /** The tallest it grows, in lines, before the output scrolls. */
    maxRows?: number;

    /** Accessible name of the terminal when there is no `title`. */
    ariaLabel?: string;

    /** Accessible name of the field the user types in. */
    inputLabel?: string;

    /** A search button in the bar, and Ctrl+F: find text in the output. */
    searchable?: boolean;

    /** A button in the bar that copies the whole output. */
    copyable?: boolean;

    /**
     * A button in the bar that saves the output as a text file; a string is
     * the file's name (left out: the title, or "terminal", with `.txt`).
     */
    downloadable?: boolean | string;

    /** A Clear button in the bar, as Ctrl+L. */
    clearable?: boolean;

    /** The tools' words, for translation; each one left out stays English. */
    labels?: Partial<TerminalLabels>;
  }

  const props = withDefaults(defineProps<Props>(), {
    lines: () => [],
    title: undefined,
    prompt: '$',
    interactive: false,
    run: undefined,
    complete: undefined,
    connection: undefined,
    rows: undefined,
    maxRows: 20,
    ariaLabel: 'Terminal',
    inputLabel: 'Terminal input',
    searchable: false,
    copyable: false,
    downloadable: false,
    clearable: false,
    labels: () => ({}),
  });

  const words = computed<TerminalLabels>(() => ({
    ...LABELS,
    ...props.labels,
  }));
  const hasTools = computed(
    () =>
      props.searchable ||
      props.copyable ||
      props.downloadable !== false ||
      props.clearable,
  );

  const emit = defineEmits<{
    /** A command was entered at the prompt (with `interactive`). */
    command: [command: string];
    /** Ctrl+C: the running command was stopped, or the line dropped. */
    interrupt: [];
    /** Ctrl+L, or `clear()`: the screen was cleared. */
    clear: [];
  }>();

  const ESC = '\u001b';
  // A colour code: built from a string, as a literal escape is not allowed.
  const SGR = new RegExp(`${ESC}\\[[0-9;]*m`, 'g');

  // A line's tone as the ANSI colour the theme below draws in the DS's.
  const TONE_CODES: Record<TerminalTone, string> = {
    ok: '32',
    warn: '33',
    error: '31',
    info: '36',
    dim: '90',
  };

  // The prompt in the palette's bright magenta, which the theme makes the
  // prompt's colour; CLIs rarely print in it.
  const promptText = () => `${ESC}[95m${props.prompt}${ESC}[0m `;

  function lineText(line: string | TerminalLine): string {
    const item: TerminalLine = typeof line === 'string' ? { text: line } : line;

    if (item.type === 'command') {
      return `${promptText()}${ESC}[1m${item.text}${ESC}[0m`;
    }

    if (item.tone) {
      const code = `${ESC}[0;${TONE_CODES[item.tone]}m`;

      return `${code}${item.text.replace(SGR, '')}${ESC}[0m`;
    }

    return item.text;
  }

  const root = ref<HTMLElement | null>(null);
  const screen = ref<HTMLElement | null>(null);
  const probe = ref<HTMLElement | null>(null);

  let term: Terminal | undefined;
  let fit: FitAddon | undefined;
  let editor: LineEditor | undefined;
  const cleanups: (() => void)[] = [];

  // ── The kit's look: the theme read from the --term-* tokens ──
  function tokenColor(name: string): string {
    const el = probe.value;

    if (!el) {
      return '';
    }

    el.style.color = `var(${name})`;

    return getComputedStyle(el).color;
  }

  const isClear = (color: string) =>
    !color || color === 'transparent' || /,\s*0\)$/.test(color);

  function readTheme(): ITheme {
    const fg = tokenColor('--term-fg');
    const bg = tokenColor('--term-bg');
    const ok = tokenColor('--term-ok');
    const warn = tokenColor('--term-warn');
    const info = tokenColor('--term-info');
    const dim = tokenColor('--term-dim');
    const errorBg = tokenColor('--term-error-bg');
    // In HC an error is a block of the accent; as text alone, its colour
    // is that block's.
    const error = isClear(errorBg) ? tokenColor('--term-error') : errorBg;
    const selectionForeground = tokenColor('--term-selection-fg');

    return {
      background: bg,
      foreground: fg,
      cursor: tokenColor('--term-cursor'),
      cursorAccent: bg,
      selectionBackground: tokenColor('--term-selection'),
      selectionForeground: isClear(selectionForeground)
        ? undefined
        : selectionForeground,
      black: dim,
      brightBlack: dim,
      red: error,
      brightRed: error,
      green: ok,
      brightGreen: ok,
      yellow: warn,
      brightYellow: warn,
      blue: info,
      brightBlue: info,
      magenta: info,
      brightMagenta: tokenColor('--term-prompt'),
      cyan: info,
      brightCyan: info,
      white: fg,
      brightWhite: fg,
    };
  }

  function readFont(): { fontFamily: string; fontSize: number } {
    const style = probe.value ? getComputedStyle(probe.value) : undefined;

    return {
      fontFamily: style?.fontFamily || 'monospace',
      fontSize: Number.parseFloat(style?.fontSize ?? '') || 12,
    };
  }

  // ── Size: as wide as the box; as tall as the output, up to maxRows ──
  function contentRows(): number {
    if (!term) {
      return 1;
    }

    const buffer = term.buffer.active;

    return buffer.baseY + buffer.cursorY + 1;
  }

  function resize(): void {
    if (!term || !fit) {
      return;
    }

    const cols = fit.proposeDimensions()?.cols ?? term.cols;
    const rows =
      props.rows ??
      (props.connection
        ? props.maxRows
        : Math.min(props.maxRows, Math.max(1, contentRows())));

    if (
      Number.isFinite(cols) &&
      cols > 0 &&
      (cols !== term.cols || rows !== term.rows)
    ) {
      term.resize(cols, rows);
      editor?.resized();
      props.connection?.resize?.(cols, rows);
    }
  }

  // After a write is drawn: the prompt goes on a line of its own.
  function onFreshLine(then: () => void): void {
    term?.write('', () => {
      if (term && term.buffer.active.cursorX > 0) {
        term.write('\r\n');
      }

      then();
    });
  }

  function hideCursorUnlessTyping(): void {
    if (!props.interactive && !props.connection) {
      term?.write(`${ESC}[?25l`);
    }
  }

  // ── Output: the lines, appended as they come ──
  let shown: (string | TerminalLine)[] = [];

  function showLines(next: (string | TerminalLine)[]): void {
    if (!term || props.connection) {
      return;
    }

    const appended =
      next.length >= shown.length &&
      shown.every((line, index) => line === next[index]);
    const fresh = appended ? next.slice(shown.length) : next;
    const first = !appended || shown.length === 0;

    editor?.hide();

    if (!appended) {
      term.reset();
      hideCursorUnlessTyping();
    }

    if (fresh.length) {
      term.write((first ? '' : '\r\n') + fresh.map(lineText).join('\r\n'));
    }

    shown = [...next];

    if (editor?.waiting) {
      onFreshLine(() => editor?.show());
    }
  }

  // ── Running a command typed at the prompt ──
  const busy = ref(false);
  let running: AbortController | undefined;
  let runId = 0;

  function nextPrompt(): void {
    onFreshLine(() => {
      busy.value = false;
      editor?.start();
    });
  }

  function printResult(result: TerminalRunResult): void {
    if (!result || !term) {
      return;
    }

    const text = Array.isArray(result)
      ? result.map(lineText).join('\r\n')
      : result;

    if (text) {
      term.write(text);
    }
  }

  function runCommand(command: string): void {
    emit('command', command);

    if (!props.run) {
      nextPrompt();

      return;
    }

    const id = ++runId;
    const controller = new AbortController();

    running = controller;
    busy.value = true;

    const context = {
      signal: controller.signal,
      write: (text: string) => {
        if (id === runId) {
          term?.write(text);
        }
      },
    };

    Promise.resolve()
      .then(() => props.run?.(command, context))
      .then(
        (result) => {
          if (id === runId) {
            printResult(result);
          }
        },
        (error: unknown) => {
          if (id === runId) {
            const message =
              error instanceof Error ? error.message : String(error);

            term?.write(`${ESC}[31m${message}${ESC}[0m`);
          }
        },
      )
      .finally(() => {
        if (id === runId) {
          running = undefined;
          nextPrompt();
        }
      });
  }

  function interrupt(): void {
    if (busy.value) {
      runId += 1;
      running?.abort();
      running = undefined;
      term?.write('^C');
      nextPrompt();
    }

    emit('interrupt');
  }

  function clearScreen(): void {
    if (!term) {
      return;
    }

    editor?.hide();
    term.clear();

    if (!editor?.waiting) {
      term.write(`\r${ESC}[K`);
    }

    editor?.show();
    shown = [];
    emit('clear');
  }

  // ── The bar's tools ──
  let search: SearchAddon | undefined;
  const searchField = ref<InstanceType<typeof CInput> | null>(null);
  const searchOpen = ref(false);
  const searchQuery = ref('');
  const results = ref({ index: -1, count: 0 });

  // Search marks take solid colours: a token's colour laid on the ground.
  function solid(name: string): string {
    const parse = (color: string) =>
      (color.match(/[\d.]+/g) ?? ['0', '0', '0']).map(Number);
    const [r, g, b, a = 1] = parse(tokenColor(name));
    const [br, bg, bb] = parse(tokenColor('--term-bg'));
    const mix = (top: number, ground: number) =>
      Math.round(top * a + ground * (1 - a))
        .toString(16)
        .padStart(2, '0');

    return `#${mix(r, br)}${mix(g, bg)}${mix(b, bb)}`;
  }

  function find(backwards = false): void {
    if (!search || !searchQuery.value) {
      results.value = { index: -1, count: 0 };
      search?.clearDecorations();

      return;
    }

    const border = tokenColor('--term-match-border');
    const framed = isClear(border) ? undefined : solid('--term-match-border');
    const options = {
      decorations: {
        matchBackground: solid('--term-match'),
        activeMatchBackground: solid('--term-match-active'),
        matchBorder: framed,
        activeMatchBorder: framed,
        matchOverviewRuler: framed ?? solid('--term-match'),
        activeMatchColorOverviewRuler: framed ?? solid('--term-match-active'),
      },
    };

    if (backwards) {
      search.findPrevious(searchQuery.value, options);
    } else {
      search.findNext(searchQuery.value, options);
    }
  }

  function openSearch(): void {
    searchOpen.value = true;
    void nextTick(() => searchField.value?.select());
  }

  function closeSearch(): void {
    searchOpen.value = false;
    search?.clearDecorations();
    term?.clearSelection();
    term?.focus();
  }

  function onSearchKey(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      find(event.shiftKey);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeSearch();
    }
  }

  watch(searchQuery, () => {
    // Typing finds from the top of what is shown again.
    term?.clearSelection();
    find();
  });

  const matchText = computed(() => {
    if (!searchQuery.value) {
      return '';
    }

    return results.value.count === 0
      ? words.value.noMatches
      : words.value.matches(results.value.index + 1, results.value.count);
  });

  // The whole output as text, kept while `copyable` is on.
  const allText = ref('');
  let textFrame = 0;

  function outputText(): string {
    if (!term) {
      return '';
    }

    const buffer = term.buffer.active;
    const rows: string[] = [];

    for (let at = 0; at < buffer.length; at += 1) {
      const line = buffer.getLine(at);

      if (line?.isWrapped && rows.length) {
        rows[rows.length - 1] += line.translateToString(true);
      } else {
        rows.push(line?.translateToString(true) ?? '');
      }
    }

    while (rows.length && rows[rows.length - 1].trim() === '') {
      rows.pop();
    }

    return rows.join('\n');
  }

  function keepText(): void {
    if (props.copyable && !textFrame) {
      textFrame = requestAnimationFrame(() => {
        textFrame = 0;
        allText.value = outputText();
      });
    }
  }

  function download(): void {
    const name =
      typeof props.downloadable === 'string'
        ? props.downloadable
        : `${props.title ?? 'terminal'}.txt`;
    const url = URL.createObjectURL(
      new Blob([outputText()], { type: 'text/plain' }),
    );
    const link = document.createElement('a');

    link.href = url;
    link.download = name;
    link.click();
    URL.revokeObjectURL(url);
  }

  // Scrolled up from the newest output: Latest brings it back.
  const scrolledUp = ref(false);

  // Read after xterm has taken the scroll in.
  function onScrolled(): void {
    requestAnimationFrame(() => {
      if (term) {
        const buffer = term.buffer.active;

        scrolledUp.value = buffer.viewportY < buffer.baseY;
      }
    });
  }

  function toLatest(): void {
    term?.scrollToBottom();
    scrolledUp.value = false;
    term?.focus();
  }

  // ── Leaving ──
  // Where Tab goes to the shell or completes a command, the keyboard could
  // not leave (WCAG 2.1.2): Esc, then Tab or Shift+Tab, leaves, as in
  // CodeMirror. The Esc still reaches the shell, for vim. The way out is
  // read out with the input, and shown while the keyboard is in.
  const keepsTab = computed(
    () => !!props.connection || (props.interactive && !!props.complete),
  );
  const leaveId = useId();
  const keyboardIn = ref(false);
  let leaving = false;
  let pressedAt = 0;

  function onPagePointer(): void {
    pressedAt = Date.now();
  }

  // Focus that comes right after a press came from the pointer.
  function onFocusIn(): void {
    keyboardIn.value = Date.now() - pressedAt > 100;
  }

  function onFocusOut(event: FocusEvent): void {
    if (!root.value?.contains(event.relatedTarget as Node | null)) {
      keyboardIn.value = false;
    }
  }

  const MODIFIERS = ['Shift', 'Control', 'Alt', 'Meta'];

  // ── Keys the terminal keeps out of the shell ──
  function onKey(event: KeyboardEvent): boolean {
    if (event.type !== 'keydown' || !term) {
      return true;
    }

    if (!MODIFIERS.includes(event.key)) {
      const leaves = leaving && event.key === 'Tab';

      leaving = event.key === 'Escape';

      // Not taken by xterm: the browser moves the focus on.
      if (leaves) {
        return false;
      }
    }

    // Ctrl+C on a selection copies it; Ctrl+C alone interrupts.
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key === 'c' &&
      term.hasSelection()
    ) {
      void navigator.clipboard?.writeText(term.getSelection());

      return false;
    }

    // Ctrl+F opens the search, when there is one.
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key === 'f' &&
      props.searchable
    ) {
      event.preventDefault();
      openSearch();

      return false;
    }

    // Ctrl+V pastes, as everywhere on the page.
    if (event.ctrlKey && event.key === 'v' && !props.connection) {
      return false;
    }

    // Tab leaves the terminal unless it completes a command.
    if (
      event.key === 'Tab' &&
      !props.connection &&
      !(props.interactive && props.complete)
    ) {
      return false;
    }

    return true;
  }

  function retheme(): void {
    if (term) {
      term.options.theme = readTheme();
    }
  }

  // Drawn in the browser only, once xterm has loaded; gone by then, it
  // draws nothing.
  let unmounted = false;

  onMounted(async () => {
    const { Terminal, FitAddon, SearchAddon, WebLinksAddon } =
      await loadXterm();

    if (unmounted || !screen.value) {
      return;
    }

    const typing = props.interactive || Boolean(props.connection);

    term = new Terminal({
      ...readFont(),
      theme: readTheme(),
      // Rows as tall as the code block's lines.
      lineHeight: 1.25,
      cols: 80,
      rows: props.rows ?? 1,
      convertEol: true,
      disableStdin: !typing,
      cursorBlink: typing,
      cursorStyle: 'block',
      cursorInactiveStyle: typing ? 'outline' : 'none',
      scrollback: 5000,
      screenReaderMode: true,
      // The search marks its matches with decorations, a proposed API.
      allowProposedApi: true,
    });
    fit = new FitAddon();
    search = new SearchAddon();
    term.loadAddon(fit);
    term.loadAddon(search);

    const found = search.onDidChangeResults((change) => {
      results.value = { index: change.resultIndex, count: change.resultCount };
    });
    const scrolled = term.onScroll(onScrolled);

    cleanups.push(
      () => found.dispose(),
      () => scrolled.dispose(),
    );
    term.loadAddon(new WebLinksAddon());
    term.open(screen.value);

    // The user's own scrolling, which xterm does not report.
    const viewport = screen.value.querySelector('.xterm-viewport');

    viewport?.addEventListener('scroll', onScrolled, { passive: true });
    cleanups.push(() => viewport?.removeEventListener('scroll', onScrolled));
    term.attachCustomKeyEventHandler(onKey);
    term.textarea?.setAttribute('aria-label', props.inputLabel);

    if (keepsTab.value) {
      term.textarea?.setAttribute('aria-describedby', leaveId);
    }

    window.addEventListener('pointerdown', onPagePointer, {
      capture: true,
      passive: true,
    });
    cleanups.push(() =>
      window.removeEventListener('pointerdown', onPagePointer, {
        capture: true,
      }),
    );
    hideCursorUnlessTyping();

    if (props.connection) {
      const stop = props.connection.subscribe((data) => term?.write(data));
      const input = term.onData((data) => props.connection?.send(data));

      cleanups.push(stop, () => input.dispose());
    } else if (props.interactive) {
      editor = new LineEditor(
        {
          out: (data) => term?.write(data),
          cols: () => term?.cols ?? 80,
          run: runCommand,
          interrupt,
          clear: clearScreen,
          complete: (input) => props.complete?.(input) ?? [],
        },
        promptText(),
      );

      const input = term.onData((data) => editor?.feed(data));

      cleanups.push(() => input.dispose());
    }

    showLines(props.lines);

    if (editor) {
      onFreshLine(() => editor?.start());
    }

    const parsed = term.onWriteParsed(() => {
      resize();
      keepText();
      onScrolled();
    });

    cleanups.push(() => parsed.dispose());

    // The box's width changes: the columns follow.
    if (typeof ResizeObserver !== 'undefined' && root.value) {
      const observer = new ResizeObserver(() => requestAnimationFrame(resize));

      observer.observe(root.value);
      cleanups.push(() => observer.disconnect());
    }

    // The kit's face arrives after the first draw.
    void document.fonts?.ready.then(() => {
      if (term) {
        term.options.fontFamily = readFont().fontFamily;
        resize();
      }
    });

    // A theme switched on the page, or on a panel around the terminal.
    const themes = new MutationObserver(retheme);

    themes.observe(document.documentElement, {
      attributes: true,
      subtree: true,
      attributeFilter: ['data-theme'],
    });
    cleanups.push(() => themes.disconnect());

    for (const query of [
      '(prefers-color-scheme: dark)',
      '(forced-colors: active)',
    ]) {
      const media = window.matchMedia?.(query);

      media?.addEventListener('change', retheme);
      cleanups.push(() => media?.removeEventListener('change', retheme));
    }

    resize();
  });

  watch(
    () => [...props.lines],
    (next) => showLines(next),
  );

  watch(
    () => props.prompt,
    () => editor?.setPrompt(promptText()),
  );

  watch(() => [props.rows, props.maxRows], resize);

  onBeforeUnmount(() => {
    unmounted = true;
    cancelAnimationFrame(textFrame);
    runId += 1;
    running?.abort();
    cleanups.forEach((cleanup) => cleanup());
    term?.dispose();
    term = undefined;
  });

  defineExpose({
    /** Prints text (ANSI codes act as in a terminal) above the prompt. */
    write(text: string): void {
      if (!term) {
        return;
      }

      editor?.hide();
      term.write(text);

      if (editor?.waiting) {
        onFreshLine(() => editor?.show());
      }
    },
    /** Clears the screen and its scrollback; the prompt stays. */
    clear: clearScreen,
    /** Puts the caret in the terminal. */
    focus: () => term?.focus(),
  });
</script>

<template>
  <div
    ref="root"
    class="c-terminal"
    role="group"
    :aria-label="title || ariaLabel"
    :aria-busy="busy || undefined"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
  >
    <div
      v-if="title || hasTools"
      class="c-terminal__head"
    >
      <span
        v-if="title"
        class="c-terminal__dots"
        aria-hidden="true"
        ><span></span><span></span><span></span
      ></span>
      <CText
        v-if="title"
        class="c-terminal__title"
        :title="title"
        size="xs"
        >{{ title }}</CText
      >
      <span class="c-terminal__tools">
        <CButton
          v-if="scrolledUp"
          size="xs"
          variant="ghost"
          icon="chevron-down"
          @click="toLatest"
          >{{ words.latest }}</CButton
        >
        <CButton
          v-if="searchable"
          size="xs"
          variant="ghost"
          icon="search"
          :label="words.search"
          :aria-expanded="searchOpen"
          @click="searchOpen ? closeSearch() : openSearch()"
        />
        <CCopyButton
          v-if="copyable"
          :value="allText"
          size="xs"
          variant="ghost"
          icon-only
          :label="words.copy"
          :copied-text="words.copied"
          :failed-text="words.copyFailed"
        />
        <CButton
          v-if="downloadable !== false"
          size="xs"
          variant="ghost"
          icon="export"
          :label="words.download"
          @click="download"
        />
        <CButton
          v-if="clearable"
          size="xs"
          variant="ghost"
          @click="clearScreen"
          >{{ words.clear }}</CButton
        >
      </span>
    </div>

    <CCollapseTransition :show="searchable && searchOpen">
      <div class="c-terminal__search">
        <CInput
          ref="searchField"
          v-model="searchQuery"
          class="c-terminal__search-field"
          type="search"
          size="sm"
          icon="search"
          :aria-label="words.search"
          :placeholder="words.search"
          @keydown="onSearchKey"
        />
        <span
          class="c-terminal__matches"
          role="status"
          >{{ matchText }}</span
        >
        <CButton
          size="xs"
          variant="ghost"
          icon="chevron-up"
          :label="words.previous"
          :disabled="results.count === 0"
          @click="find(true)"
        />
        <CButton
          size="xs"
          variant="ghost"
          icon="chevron-down"
          :label="words.next"
          :disabled="results.count === 0"
          @click="find()"
        />
        <CButton
          size="xs"
          variant="ghost"
          icon="x"
          :label="words.closeSearch"
          @click="closeSearch"
        />
      </div>
    </CCollapseTransition>

    <div class="c-terminal__body">
      <CButton
        v-if="scrolledUp && !title && !hasTools"
        class="c-terminal__latest"
        size="xs"
        icon="chevron-down"
        @click="toLatest"
        >{{ words.latest }}</CButton
      >
      <div
        ref="screen"
        class="c-terminal__screen"
      ></div>
      <template v-if="keepsTab">
        <span
          :id="leaveId"
          class="c-visually-hidden"
          >{{ words.leave }}</span
        >
        <span
          v-if="keyboardIn"
          class="c-terminal__leave"
          aria-hidden="true"
          ><CKbd keys="esc tab"
        /></span>
      </template>
    </div>

    <!-- Where the theme's colours and face are read from the tokens. -->
    <span
      ref="probe"
      class="c-terminal__probe"
      aria-hidden="true"
    ></span>
  </div>
</template>

<style scoped>
  .c-terminal {
    position: relative;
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
    min-height: var(--term-head-h);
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
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    --text-fg: var(--term-dim);
  }

  .c-terminal__tools {
    display: flex;
    flex: none;
    gap: var(--space-1);
    align-items: center;
    margin-left: auto;
  }

  .c-terminal__search {
    display: flex;
    gap: var(--space-1);
    align-items: center;
    padding: var(--space-2) var(--space-3);
    font-family: var(--font-sans);
    background: var(--term-head-bg);
    border-bottom: var(--term-rule);
  }

  .c-terminal__search-field {
    flex: 1;
    min-width: 0;
    max-width: 280px;
  }

  .c-terminal__matches {
    min-width: 0;
    padding: 0 var(--space-2);
    font-size: var(--d-text-meta);
    white-space: nowrap;
    color: var(--term-dim);
  }

  /* With no bar, Latest floats over the output's corner. */
  .c-terminal__latest {
    position: absolute;
    right: var(--space-3);
    bottom: var(--space-3);
    z-index: 1;
  }

  .c-terminal__body {
    position: relative;
    padding: var(--space-3) 14px;
  }

  /* The way out, at the corner while the keyboard is in. */
  .c-terminal__leave {
    position: absolute;
    right: var(--space-2);
    bottom: var(--space-2);
    z-index: 1;
    pointer-events: none;
  }

  /* The focus ring over the screen, which would hide an inset shadow. */
  .c-terminal__body:focus-within::after {
    position: absolute;
    inset: 0;
    pointer-events: none;
    content: '';
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    outline-offset: calc(-1 * var(--focus-ring-width));
    box-shadow: var(--ring-in);
  }

  .c-terminal__screen {
    min-width: 0;
  }

  /* The block cursor as tall as a letter, not the whole row with its
     spacing; blinking keeps working, as it only changes the colours. */
  .c-terminal__screen :deep(.xterm-cursor.xterm-cursor-block) {
    clip-path: inset(calc((100% - 1.15em) / 2) 0);
  }

  .c-terminal__screen :deep(.xterm-viewport) {
    background-color: var(--term-bg) !important;
  }

  .c-terminal__probe {
    position: absolute;
    width: 0;
    height: 0;
    overflow: hidden;
    font-family: var(--font-mono);
    font-size: var(--d-text-sm);
  }

  @media (forced-colors: active) {
    .c-terminal__dots > span {
      forced-color-adjust: none;
      background: CanvasText;
    }
  }
</style>
