<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    useId,
    watch,
    type StyleValue,
  } from 'vue';
  import type { TextareaHTMLAttributes } from 'vue';
  import { joinIds, useFieldControl } from '../../composables/useField';
  import { useFormState } from '../../composables/useFormState';
  import { controlAttrs } from '../../helpers/attrs';
  import { useLocale } from '../../i18n/useLocale';
  import type { CodeLanguage } from '../../types/code';
  import { highlightLines } from '../CCodeBlock/highlight';
  import LeaveHint from '../keys/LeaveHint.vue';
  import {
    canHighlight,
    drawLines,
    highlightOf,
    rangeOf,
    splitDrifts,
    type DrawnLine,
  } from './drawing';
  import { insertIndent, newLine, shiftLines, type CodeEdit } from './editing';

  // Attributes go to the <textarea> itself (`name`, `autofocus`, `@blur`);
  // a class and a style to the frame around it.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`TextareaHTMLAttributes`) go to the `<textarea>` that
  // takes the typing, `class` and `style` to the editor's box.
  interface Props extends /* @vue-ignore */ Omit<
    TextareaHTMLAttributes,
    'wrap' | 'rows' | 'placeholder' | 'readonly' | 'disabled'
  > {
    /**
     * The language used to colour the code (syntax highlighting). The
     * default is `yaml`. Any language that `CCodeBlock` supports works, such
     * as `json`, `toml`, `python` or `sql`. `text` leaves the code plain.
     */
    language?: CodeLanguage;

    /**
     * The width of one indent step, in columns. It is the number of spaces
     * that Tab inserts, and the width at which a tab character is drawn.
     * YAML usually uses 2; JSON often uses 4.
     */
    tabSize?: number;

    /**
     * Makes Tab insert a tab character instead of spaces, and makes Enter
     * keep the indent in tab characters. When left out, a `makefile` is
     * indented with tab characters (make requires them) and every other
     * language with spaces. Set it to `false` to indent a makefile with
     * spaces.
     */
    indentWithTabs?: boolean;

    /**
     * Shows line numbers in a column on the left. They help the user find
     * the line that an error message names.
     */
    showLineNumbers?: boolean;

    /**
     * Breaks long lines at the right edge instead of scrolling them
     * sideways.
     */
    wrap?: boolean;

    /**
     * The minimum height, in lines. The editor is at least this tall, even
     * when it is empty or its code is short.
     */
    rows?: number;

    /**
     * The maximum height, in lines. The editor grows with its code up to
     * this height, then scrolls inside.
     */
    maxRows?: number;

    /**
     * Text shown while the editor is empty. Use an example of the expected
     * code, not an instruction, and never use it instead of a label.
     */
    placeholder?: string;

    /**
     * The code cannot be changed. The user can still focus, scroll, select
     * and copy it, and Tab moves the focus on instead of indenting.
     */
    readonly?: boolean;

    /**
     * The editor is dimmed and cannot be focused, and its value is not sent
     * when a native form is submitted.
     */
    disabled?: boolean;

    /**
     * Shows a red frame and sets `aria-invalid`. Use it for an editor
     * outside a `CField`; inside one, the field's `error` does this.
     */
    invalid?: boolean;

    /**
     * The name that screen readers announce. Use it when the editor has no
     * visible label, for example when it is not inside a `CField`.
     */
    ariaLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    language: 'yaml',
    tabSize: 2,
    indentWithTabs: undefined,
    showLineNumbers: true,
    wrap: false,
    rows: 6,
    maxRows: 20,
    placeholder: undefined,
    readonly: false,
    disabled: false,
    invalid: false,
    ariaLabel: undefined,
  });

  /** The code in the editor, bound with `v-model`. */
  const model = defineModel<string>({ default: '' });

  // Tab indents here, so the way out is said (WCAG 2.1.2): read out with
  // the field (`codeEditor.keysHint`), and its keys shown at the corner
  // while it has the focus.
  const locale = useLocale();

  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));

  const {
    fieldId,
    fieldInvalid,
    fieldDescribedBy,
    fieldRequired,
    fieldLabelled,
  } = useFieldControl();

  const textarea = ref<HTMLTextAreaElement | null>(null);
  const scroller = ref<HTMLElement | null>(null);
  const drawn = ref<HTMLElement | null>(null);
  const hintId = useId();
  const focused = ref(false);

  const isInvalid = computed(() => props.invalid || fieldInvalid.value);
  const editable = computed(() => !isDisabled.value && !isReadonly.value);
  const tab = computed(() => Math.max(1, Math.round(props.tabSize)));
  const tabs = computed(
    () => props.indentWithTabs ?? props.language === 'makefile',
  );
  const rows = computed(() => Math.max(1, Math.round(props.rows)));
  const maxRows = computed(() =>
    Math.max(rows.value, Math.round(props.maxRows)),
  );

  // What the field holds right now, a word being composed (an IME)
  // included: the drawing follows it, the model only once it is composed.
  const text = ref(model.value ?? '');

  watch(model, (value) => {
    if ((value ?? '') !== text.value) {
      text.value = value ?? '';
    }
  });

  // Coloured by highlights where spans would part from the field and the
  // browser has highlights (drawing.ts), and a word being composed marked
  // by one wherever it has them; decided once mounted, so a page drawn on
  // a server matches its first render.
  const marking = ref(false);
  const painting = ref(false);

  onMounted(() => {
    marking.value = canHighlight();
    painting.value = marking.value && splitDrifts();
  });

  // Highlighted whole, then line by line: one row a line of the field,
  // so the last one after a final line break and the one of an empty
  // field are drawn too.
  const lines = computed<DrawnLine[]>(() => {
    const value = text.value;
    const html = highlightLines(value, props.language);

    if (value === '' || /[\r\n]$/.test(value)) {
      html.push('');
    }

    return painting.value
      ? drawLines(html, { colour: !isDisabled.value })
      : html.map((line) => ({ html: line, paints: [] }));
  });

  // Where the word being composed stands in the code, while it is.
  const composition = ref<{ start: number; end: number } | undefined>();

  // ── Colouring by highlights ──
  // Only the lines in sight are coloured, and a box's height of lines
  // above and below: Safari repaints every range with every keystroke, and
  // a long file has thousands. A line's ranges are made again only when
  // its drawing is.
  interface Painted {
    code: Element;
    html: string;
    ranges: [Highlight, StaticRange][];
  }

  const painted = new Map<number, Painted>();
  let underline: [Highlight, StaticRange] | undefined;

  function unpaint(entry: Painted | undefined): void {
    entry?.ranges.forEach(([highlight, range]) => highlight.delete(range));
  }

  // The rows from the first to the last that reach into the box's view,
  // stretched by its height either way.
  function rowsInSight(drawnRows: HTMLCollection, box: HTMLElement): number[] {
    const frame = box.getBoundingClientRect();
    const top = frame.top - box.clientHeight;
    const bottom = frame.bottom + box.clientHeight;

    function first(above: (rect: DOMRect) => boolean): number {
      let low = 0;
      let high = drawnRows.length;

      while (low < high) {
        const middle = (low + high) >> 1;

        if (above((drawnRows[middle] as Element).getBoundingClientRect())) {
          low = middle + 1;
        } else {
          high = middle;
        }
      }

      return low;
    }

    return [
      first((rect) => rect.bottom < top),
      first((rect) => rect.top <= bottom),
    ];
  }

  function paint(): void {
    const drawnRows = drawn.value?.children;
    const box = scroller.value;

    if (!painting.value || !drawnRows || !box) {
      return;
    }

    const [from, to] = rowsInSight(drawnRows, box);

    painted.forEach((entry, index) => {
      if (index < from || index >= to) {
        unpaint(entry);
        painted.delete(index);
      }
    });

    for (let index = from; index < to; index += 1) {
      const line = lines.value[index];
      const code = drawnRows[index]?.lastElementChild;
      const before = painted.get(index);

      if (
        !line ||
        !code ||
        (before?.code === code && before.html === line.html)
      ) {
        continue;
      }

      unpaint(before);

      const ranges = line.paints.flatMap(
        ({ start, end, token }): [Highlight, StaticRange][] => {
          const range = rangeOf(code, start, end);

          return range ? [[highlightOf(`c-code-editor-${token}`), range]] : [];
        },
      );

      ranges.forEach(([highlight, range]) => highlight.add(range));
      painted.set(index, { code, html: line.html, ranges });
    }
  }

  // Scrolled: the lines come in coloured, before the frame is drawn.
  let paintFrame = 0;

  function onBoxScroll(): void {
    if (painting.value && !paintFrame) {
      paintFrame = requestAnimationFrame(() => {
        paintFrame = 0;
        paint();
      });
    }
  }

  // The word being composed, underlined in the drawing: the field marks it
  // in its own text colour, which is transparent here.
  function drawComposition(): void {
    if (underline) {
      underline[0].delete(underline[1]);
      underline = undefined;
    }

    const word = composition.value;

    if (!marking.value || !word || word.end <= word.start) {
      return;
    }

    const before = text.value.slice(0, word.start);
    const row = before.split('\n').length - 1;
    const column = word.start - before.lastIndexOf('\n') - 1;
    const code = drawn.value?.children[row]?.lastElementChild;
    const range = code && rangeOf(code, column, column + word.end - word.start);

    if (range) {
      underline = [highlightOf('c-code-editor-composing'), range];
      underline[0].add(range);
    }
  }

  const digits = computed(() => Math.max(2, String(lines.value.length).length));

  // ── Keeping the field over its drawing ──
  // The field is as large as the drawn code and never scrolls itself: the
  // box around both does. The browser brings the caret into view before
  // the drawing has grown with a change, so a line typed or pasted past
  // the edge is left short of it, or scrolls the field inside. Once the
  // drawing has grown, the field is put back and the box brought to the
  // caret.
  function settle(): void {
    const field = textarea.value;

    if (!field) {
      return;
    }

    field.scrollTop = 0;
    field.scrollLeft = 0;
    revealCaret();
  }

  // Scrolled inside by the browser all the same (a selection dragged past
  // the edge).
  function onFieldScroll(): void {
    const field = textarea.value;

    if (field && (field.scrollTop !== 0 || field.scrollLeft !== 0)) {
      settle();
    }
  }

  // Where the caret is drawn: beside the character before it (after it, at
  // a line's start), measured in the drawing.
  function caretAt(
    field: HTMLTextAreaElement,
  ): { x: number; top: number; bottom: number } | undefined {
    const at =
      field.selectionDirection === 'backward'
        ? field.selectionStart
        : field.selectionEnd;
    const before = field.value.slice(0, at);
    const row = before.split('\n').length - 1;
    const column = at - before.lastIndexOf('\n') - 1;
    const code = drawn.value?.children[row]?.lastElementChild;
    const range = document.createRange();

    // No layout to measure (a test's DOM): nothing to scroll to.
    if (!code || typeof range.getBoundingClientRect !== 'function') {
      return undefined;
    }

    const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
    const target = Math.max(0, column - 1);
    let passed = 0;

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const length = node.textContent?.length ?? 0;

      if (target < passed + length) {
        range.setStart(node, target - passed);
        range.setEnd(node, target - passed + 1);

        const rect = range.getBoundingClientRect();

        return {
          x: column > 0 ? rect.right : rect.left,
          top: rect.top,
          bottom: rect.bottom,
        };
      }

      passed += length;
    }

    const rect = code.getBoundingClientRect();

    return {
      x: rect.left + (parseFloat(getComputedStyle(code).paddingLeft) || 0),
      top: rect.top,
      bottom: rect.bottom,
    };
  }

  // Scrolls the box just enough to show the caret with the code's own
  // margins round it, clear of the line numbers, which stand over the
  // code's left edge.
  function revealCaret(): void {
    const box = scroller.value;
    const field = textarea.value;
    const caret = field ? caretAt(field) : undefined;

    if (!box || !field || !caret) {
      return;
    }

    const frame = box.getBoundingClientRect();
    const style = getComputedStyle(field);
    const top = frame.top + box.clientTop + (parseFloat(style.paddingTop) || 0);
    const bottom =
      frame.top +
      box.clientTop +
      box.clientHeight -
      (parseFloat(style.paddingBottom) || 0);
    const left =
      frame.left +
      box.clientLeft +
      field.offsetLeft +
      (parseFloat(style.paddingLeft) || 0);
    const right =
      frame.left +
      box.clientLeft +
      box.clientWidth -
      (parseFloat(style.paddingRight) || 0);

    if (caret.top < top) {
      box.scrollTop -= top - caret.top;
    } else if (caret.bottom > bottom) {
      box.scrollTop += caret.bottom - bottom;
    }

    if (caret.x < left) {
      box.scrollLeft -= left - caret.x;
    } else if (caret.x > right) {
      box.scrollLeft += caret.x - right;
    }
  }

  // ── Typing ──
  // As native `v-model` does, the value goes out once a word is composed,
  // not with every keystroke that builds it.
  let composing = false;

  // A refused or changed value is put back: Vue does not touch a field
  // whose binding did not change.
  function onInput(event: Event): void {
    const field = event.target as HTMLTextAreaElement;

    text.value = field.value;

    if (!composing) {
      model.value = field.value;
      void nextTick(() => {
        const value = model.value ?? '';

        if (field.value !== value) {
          field.value = value;
          text.value = value;
        }

        settle();
      });
    } else {
      void nextTick(settle);
    }
  }

  function onCompositionStart(): void {
    const start = textarea.value?.selectionStart ?? 0;

    composing = true;
    composition.value = { start, end: start };
  }

  function onCompositionUpdate(event: CompositionEvent): void {
    const start = composition.value?.start ?? 0;

    composition.value = { start, end: start + (event.data ?? '').length };
  }

  function onCompositionEnd(event: CompositionEvent): void {
    composing = false;
    composition.value = undefined;
    onInput(event);
  }

  // Whether a change keeps to the field's `maxlength`: the browser cuts
  // what does not fit, and with a shifted block that is the end of the
  // code. A change that does not lengthen the code always fits.
  function fits(field: HTMLTextAreaElement, edit: CodeEdit): boolean {
    const grows = edit.text.length - (edit.to - edit.from);

    return (
      field.maxLength < 0 ||
      grows <= 0 ||
      field.value.length + grows <= field.maxLength
    );
  }

  // The browser types text in a line at a time, slower with every line: a
  // thousand shifted lines took a second, two thousand several. A block
  // that long goes in as markup, at once; where the browser does not take
  // markup in a field, or takes it otherwise, it is typed after all.
  const MANY_LINES = 100;

  function insert(field: HTMLTextAreaElement, edit: CodeEdit): boolean {
    if (edit.text === '') {
      return document.execCommand('delete');
    }

    if (edit.text.split('\n').length > MANY_LINES) {
      const before = field.value;
      const after =
        before.slice(0, edit.from) + edit.text + before.slice(edit.to);
      const markup = edit.text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

      if (document.execCommand('insertHTML', false, markup)) {
        if (field.value === after) {
          return true;
        }

        // Taken otherwise: taken back, and set directly if undo cannot.
        document.execCommand('undo');

        if (field.value !== before) {
          field.value = before;

          return false;
        }

        field.setSelectionRange(edit.from, edit.to);
      }
    }

    return document.execCommand('insertText', false, edit.text);
  }

  // The change goes through the browser's own editing, so Ctrl+Z takes it
  // back as one step; where that is missing it is set directly, and only
  // the undo of it is lost.
  function apply(edit: CodeEdit): void {
    const field = textarea.value;

    if (!field) {
      return;
    }

    field.setSelectionRange(edit.from, edit.to);

    const done =
      typeof document.execCommand === 'function' && insert(field, edit);

    if (!done) {
      field.setRangeText(edit.text, edit.from, edit.to, 'end');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    }

    field.setSelectionRange(edit.start, edit.end);
  }

  // ── Keys ──
  // Tab indents, so it cannot also leave (WCAG 2.1.2): Esc, then Tab or
  // Shift+Tab, leaves, as in CodeMirror. The first Esc stays here, so a
  // modal around the editor does not close on it; a second one reaches it.
  const MODIFIERS = ['Shift', 'Control', 'Alt', 'Meta'];
  let leaving = false;

  function onKeydown(event: KeyboardEvent): void {
    const field = textarea.value;

    // A key of a word being composed is the IME's, and so is the one that
    // ends it: Safari sends that after the composition, as 229.
    if (
      !field ||
      !editable.value ||
      event.isComposing ||
      event.keyCode === 229
    ) {
      return;
    }

    if (MODIFIERS.includes(event.key)) {
      return;
    }

    const wasLeaving = leaving;

    leaving = event.key === 'Escape';

    if (event.key === 'Escape') {
      if (!wasLeaving) {
        event.preventDefault();
      }

      return;
    }

    const plain = !event.ctrlKey && !event.metaKey && !event.altKey;
    const { selectionStart: start, selectionEnd: end, value } = field;

    if (event.key === 'Tab' && plain) {
      if (wasLeaving) {
        return;
      }

      event.preventDefault();

      const edit =
        start === end && !event.shiftKey
          ? insertIndent(value, start, tab.value, tabs.value)
          : shiftLines(
              value,
              start,
              end,
              tab.value,
              event.shiftKey,
              tabs.value,
            );

      if (edit && fits(field, edit)) {
        apply(edit);
      }
    } else if (event.key === 'Enter' && plain && !event.shiftKey) {
      const edit = newLine(value, start, end, tab.value, tabs.value);

      // No room for the indent: the browser's own line break, if that fits.
      if (fits(field, edit)) {
        event.preventDefault();
        apply(edit);
      }
    }
  }

  // The caret moved by a key, a click or a drag: Safari does not scroll
  // the box to it, as the field itself never scrolls.
  function onSelectionChange(): void {
    if (document.activeElement === textarea.value) {
      revealCaret();
    }
  }

  function onFocus(): void {
    focused.value = true;
    document.addEventListener('selectionchange', onSelectionChange);
  }

  function onBlur(): void {
    focused.value = false;
    leaving = false;
    document.removeEventListener('selectionchange', onSelectionChange);
  }

  watch(
    [lines, composition],
    () => {
      paint();
      drawComposition();
    },
    { flush: 'post' },
  );

  onBeforeUnmount(() => {
    document.removeEventListener('selectionchange', onSelectionChange);
    cancelAnimationFrame(paintFrame);
    painted.forEach(unpaint);
    painted.clear();
    composition.value = undefined;
    drawComposition();
  });

  // A press in the frame outside the field (the line numbers, the room
  // under the code, the room kept for the keys) puts the caret in it, as
  // an input's box does. A press that moves the caret after Esc ends the
  // way out, as a key does.
  function onPointerDown(event: PointerEvent): void {
    leaving = false;

    if (event.target !== textarea.value && !isDisabled.value) {
      event.preventDefault();
      textarea.value?.focus();
    }
  }

  defineExpose({
    /** Moves the focus into the editor. */
    focus: () => textarea.value?.focus(),
    /** Selects all of the code. */
    select: () => textarea.value?.select(),
  });
</script>

<template>
  <div
    class="c-code-editor"
    :class="[
      $attrs.class,
      {
        'c-code-editor--numbered': showLineNumbers,
        'c-code-editor--wrap': wrap,
        'c-code-editor--invalid': isInvalid,
        'c-code-editor--readonly': isReadonly,
        'c-code-editor--disabled': isDisabled,
        'c-code-editor--composing': composition && marking,
        'c-code-editor--composing-text': composition && !marking,
      },
    ]"
    :style="[
      {
        '--_rows': rows,
        '--_max-rows': maxRows,
        '--_digits': digits,
        '--_tab': tab,
      },
      $attrs.style as StyleValue,
    ]"
    @pointerdown.self="onPointerDown"
  >
    <div
      ref="scroller"
      class="c-code-editor__scroll"
      @scroll.passive="onBoxScroll"
    >
      <div
        class="c-code-editor__content"
        @pointerdown="onPointerDown"
      >
        <!-- The code as it is seen; the field over it takes the typing. -->
        <div
          ref="drawn"
          class="c-code-editor__lines"
          :class="{ 'c-hl': !isDisabled }"
          translate="no"
          aria-hidden="true"
        >
          <div
            v-for="(line, index) in lines"
            :key="index"
            class="c-code-editor__line"
          >
            <span
              v-if="showLineNumbers"
              class="c-code-editor__number"
              ><span>{{ index + 1 }}</span></span
            >
            <!-- highlight.js escapes the source, and so does the drawing, so the result is safe to set as HTML. -->
            <!-- eslint-disable-next-line vue/no-v-html -->
            <span
              class="c-code-editor__code"
              v-html="line.html"
            ></span>
          </div>
        </div>

        <textarea
          v-bind="controlAttrs($attrs)"
          :id="fieldId ?? ($attrs.id as string | undefined)"
          ref="textarea"
          class="c-code-editor__input"
          :value="text"
          :wrap="wrap ? 'soft' : 'off'"
          :placeholder="placeholder"
          :readonly="isReadonly"
          :disabled="isDisabled"
          :required="fieldRequired || ($attrs.required as boolean | undefined)"
          spellcheck="false"
          autocapitalize="off"
          autocomplete="off"
          autocorrect="off"
          :aria-invalid="isInvalid || undefined"
          :aria-describedby="
            joinIds(
              fieldDescribedBy,
              editable ? hintId : undefined,
              $attrs['aria-describedby'],
            )
          "
          :aria-label="fieldLabelled ? undefined : ariaLabel"
          @input="onInput"
          @compositionstart="onCompositionStart"
          @compositionupdate="onCompositionUpdate"
          @compositionend="onCompositionEnd"
          @keydown="onKeydown"
          @focus="onFocus"
          @blur="onBlur"
          @scroll="onFieldScroll"
        ></textarea>
      </div>
    </div>

    <LeaveHint
      v-if="editable"
      :id="hintId"
      :text="locale.codeEditor.keysHint"
      :shown="focused"
    />
  </div>
</template>

<style scoped>
  /* The code block's ground and colours in a field's frame. Two layers
     share one box and one scroll: the code as drawn, and over it a field
     whose own text is transparent and which shows only its caret and its
     selection. Every metric that places a character is set once here and
     inherited by both. A layer of its own: the sticky line numbers and
     the keys at the corner rise over the field, never over what is
     outside the editor. */
  .c-code-editor {
    --_line: calc(var(--lh-base) * 1em);
    --_pad-y: var(--d-input-py);
    --_pad-x: var(--d-input-px);
    --_gutter: 0px;
    --_code-start: var(--_pad-x);
    --_tint: transparent;

    position: relative;
    isolation: isolate;
    box-sizing: border-box;
    min-width: 0;
    /* Room under the code for the keys that leave, so they never stand
       over a line, scrolled or not: the code scrolls above it. Kept in
       every state, read-only and disabled too, so the same `rows` is the
       same height whatever the state. */
    padding-bottom: calc(var(--_line) + var(--space-2));
    overflow: hidden;
    font-family: var(--font-mono);
    font-size: var(--d-text-sm);
    line-height: var(--_line);
    tab-size: var(--_tab);
    /* Code runs left to right, unindented and as typed, whatever the page
       around does with its text (a centred card, a right-to-left page):
       the field takes none of that from the page, the drawing would, and
       the two would part. */
    direction: ltr;
    text-align: left;
    text-indent: 0;
    text-transform: none;
    word-spacing: normal;
    hyphens: manual;
    color: var(--editor-fg);
    background: linear-gradient(var(--_tint), var(--_tint)), var(--editor-bg);
    border: var(--inp-border-width) solid var(--inp-border);
    border-radius: var(--inp-radius);
    transition:
      border-color var(--dur-base) var(--ease-precise),
      box-shadow var(--dur-base) var(--ease-precise);
  }

  /* A line a whole number of pixels high. Safari places the field's lines
     at fractions of a pixel but snaps each drawn row: a fraction left in
     would part the two by a pixel every hundred lines. */
  @supports (line-height: round(1em, 1px)) {
    .c-code-editor {
      /* stylelint-disable-next-line declaration-property-value-disallowed-list -- rounds to whole pixels */
      --_line: round(calc(var(--lh-base) * 1em), 1px);
    }
  }

  /* The numbers' column: as wide as the longest number, with room on both
     sides; the code then starts close to it. */
  .c-code-editor--numbered {
    --_gutter: calc(var(--_digits) * 1ch + var(--_pad-x) + var(--space-2));
    --_code-start: var(--space-1);
  }

  /* At least `rows` lines, at most `maxRows`, then it scrolls. A grid, so
     the code fills the box when it is shorter: a press under it lands in
     the field. Unwrapped, the code is as wide as its longest line. */
  .c-code-editor__scroll {
    display: grid;
    grid-template-columns: minmax(max-content, 1fr);
    min-height: calc(var(--_rows) * var(--_line) + 2 * var(--_pad-y));
    max-height: calc(var(--_max-rows) * var(--_line) + 2 * var(--_pad-y));
    overflow: auto;
  }

  .c-code-editor--wrap .c-code-editor__scroll {
    grid-template-columns: minmax(0, 1fr);
  }

  .c-code-editor__content {
    position: relative;
  }

  .c-code-editor__lines {
    padding: var(--_pad-y) 0;
    user-select: none;
  }

  .c-code-editor__line {
    display: flex;
  }

  /* Stays in view as the code scrolls sideways, on the editor's ground.
     One line high, whatever its smaller figures add to their line box: a
     row is as tall as its code, as the field's line is, or the two drift
     apart line by line. */
  .c-code-editor__number {
    position: sticky;
    left: 0;
    z-index: 1;
    flex: none;
    box-sizing: border-box;
    width: var(--_gutter);
    height: var(--_line);
    padding-right: var(--space-2);
    color: var(--editor-gutter-fg);
    text-align: right;
    background: linear-gradient(var(--_tint), var(--_tint)), var(--editor-bg);
  }

  .c-code-editor__number > span {
    font-size: var(--d-text-meta);
  }

  .c-code-editor__code {
    flex: 1;
    min-width: 0;
    padding: 0 var(--_pad-x) 0 var(--_code-start);
    white-space: pre;
  }

  /* An empty line keeps its height. */
  .c-code-editor__code::after {
    content: '\200b';
  }

  .c-code-editor__input {
    position: absolute;
    top: 0;
    left: var(--_gutter);
    box-sizing: border-box;
    width: calc(100% - var(--_gutter));
    height: 100%;
    margin: 0;
    padding: var(--_pad-y) var(--_pad-x) var(--_pad-y) var(--_code-start);
    overflow: hidden;
    font: inherit;
    letter-spacing: inherit;
    tab-size: inherit;
    color: transparent;
    white-space: pre;
    overflow-wrap: normal;
    caret-color: var(--editor-caret);
    resize: none;
    background: transparent;
    border: 0;
    border-radius: 0;
    outline: none;
  }

  .c-code-editor--wrap .c-code-editor__code,
  .c-code-editor--wrap .c-code-editor__input {
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }

  .c-code-editor__input::placeholder {
    color: var(--inp-placeholder-fg);
    opacity: 1;
  }

  /* A tint the drawn code shows through; on an opaque one the selected
     text is drawn by the field, in its own colour. */
  .c-code-editor__input::selection {
    color: var(--editor-selection-fg);
    background: var(--editor-selection);
  }

  .c-code-editor:hover {
    border-color: var(--inp-border-hover);
  }

  .c-code-editor:focus-within {
    border-color: var(--inp-border-focus);
    box-shadow: var(--ring-out);
  }

  .c-code-editor--invalid,
  .c-code-editor--invalid:hover,
  .c-code-editor--invalid:focus-within {
    border-color: var(--inp-border-error);
    border-style: var(--inp-error-border-style);
    border-width: var(--inp-error-border-width);
  }

  .c-code-editor--invalid:focus-within {
    box-shadow: var(--ring-out-error);
  }

  /* Read-only takes no typing: an arrow, not a text caret. */
  .c-code-editor--readonly .c-code-editor__input {
    cursor: default;
  }

  .c-code-editor--readonly:not(.c-code-editor--invalid),
  .c-code-editor--readonly:not(.c-code-editor--invalid):hover {
    border-color: var(--inp-border);
  }

  /* Dimmed and plain: without `c-hl` the code takes the one muted colour. */
  .c-code-editor--disabled,
  .c-code-editor--disabled:hover {
    --_tint: var(--inp-bg-disabled);

    color: var(--inp-fg-disabled);
    cursor: not-allowed;
    border-color: var(--inp-border);
    border-style: var(--inp-disabled-border-style);
    box-shadow: none;
  }

  .c-code-editor--disabled .c-code-editor__input {
    cursor: not-allowed;
  }

  /* Over the field while a word is composed: what the IME paints behind
     the word (a highlight, in some) stays behind it, and the word shows in
     its colours, underlined by the drawing. */
  .c-code-editor--composing .c-code-editor__lines {
    position: relative;
    z-index: 1;
    pointer-events: none;
  }

  /* Without highlights to underline it, the word is shown by the field
     itself, with the IME's own marks, and the drawing gives way. */
  .c-code-editor--composing-text .c-code-editor__code {
    visibility: hidden;
  }

  .c-code-editor--composing-text .c-code-editor__input {
    color: var(--editor-fg);
  }

  /* Forced colours paint every text alike: the field's own text is shown
     and the drawing under it hidden, so nothing is drawn twice. */
  @media (forced-colors: active) {
    .c-code-editor__code {
      visibility: hidden;
    }

    .c-code-editor__input {
      color: CanvasText;
    }

    .c-code-editor--disabled .c-code-editor__input {
      color: GrayText;
    }

    .c-code-editor:focus-within {
      outline: var(--focus-ring-width) solid Highlight;
    }
  }
</style>

<style src="../CCodeBlock/hljs.css"></style>

<style>
  /* The drawing's tokens where the browser colours them by highlights
     (drawing.ts), in the code block's syntax colours. Page-wide names, one
     each, shared by every editor on the page. */
  ::highlight(c-code-editor-punctuation) {
    color: var(--hl-punctuation);
  }

  ::highlight(c-code-editor-keyword) {
    color: var(--hl-keyword);
  }

  ::highlight(c-code-editor-type) {
    color: var(--hl-type);
  }

  ::highlight(c-code-editor-string) {
    color: var(--hl-string);
  }

  ::highlight(c-code-editor-string-escape) {
    color: var(--hl-string-escape);
  }

  ::highlight(c-code-editor-function) {
    color: var(--hl-function);
  }

  ::highlight(c-code-editor-number) {
    color: var(--hl-number);
  }

  ::highlight(c-code-editor-operator) {
    color: var(--hl-operator);
  }

  ::highlight(c-code-editor-comment) {
    color: var(--hl-comment);
  }

  ::highlight(c-code-editor-addition) {
    color: var(--hl-addition);
  }

  ::highlight(c-code-editor-deletion) {
    color: var(--hl-deletion);
  }

  /* The word an IME is composing, marked as the field would mark it. */
  ::highlight(c-code-editor-composing) {
    text-decoration: underline;
  }
</style>
