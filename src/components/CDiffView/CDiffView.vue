<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import type { CodeLanguage } from '../../types/code';
  import { highlightLines } from '../CCodeBlock/highlight';
  import CResult from '../CResult/CResult.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import CText from '../CText/CText.vue';
  import { useLocale } from '../../i18n/useLocale';
  import { diffLines, foldLines, type DiffLine } from './diff';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'title'> {
    /**
     * The old text, for example a configuration before an edit or the
     * version that was last applied.
     */
    before: string;

    /** The new text: the current version, or the version about to be applied. */
    after: string;

    /**
     * The language used to colour the lines (syntax highlighting). `text`,
     * the default, leaves them plain.
     */
    language?: CodeLanguage;

    /**
     * A heading in the strip above the lines that names what changed,
     * usually a file name. The strip also shows the language and the number
     * of changes.
     */
    title?: string;

    /**
     * How many unchanged lines to show on each side of a change. Longer runs
     * of unchanged lines are folded into one row, and clicking the row shows
     * them. `0` shows only the changed lines; `Infinity` shows every line.
     */
    context?: number;

    /**
     * Breaks long lines onto the next line instead of scrolling them
     * sideways.
     */
    wrap?: boolean;

    /**
     * A function that returns the text for the number of changes shown in
     * the strip. When left out, the text comes from the locale ("3 changes"
     * in English).
     */
    changesText?: (count: number) => string;

    /**
     * A function that returns the text of a folded row for the number of
     * hidden lines. When left out, the text comes from the locale
     * ("12 unchanged lines" in English).
     */
    foldText?: (count: number) => string;

    /**
     * The message shown instead of the lines when the two texts are the
     * same. When left out, the text comes from the locale ("No changes" in
     * English).
     */
    emptyText?: string;

    /**
     * The message shown when the texts differ only in their line breaks
     * (CRLF or LF line endings, or a newline at the end). The lines
     * themselves cannot show this difference. When left out, the text comes
     * from the locale ("Only the line breaks differ" in English).
     */
    breaksText?: string;

    /**
     * What screen readers announce before a removed line. When left out,
     * the text comes from the locale ("Removed" in English).
     */
    removedLabel?: string;

    /**
     * What screen readers announce before an added line. When left out, the
     * text comes from the locale ("Added" in English).
     */
    addedLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    language: 'text',
    title: undefined,
    context: 3,
    wrap: false,
    changesText: undefined,
    foldText: undefined,
    emptyText: undefined,
    breaksText: undefined,
    removedLabel: undefined,
    addedLabel: undefined,
  });

  const locale = useLocale();

  // The words: a prop given wins over the locale's.
  const words = computed(() => {
    const own = locale.value.diffView;

    return {
      changes: props.changesText ?? own.changes,
      fold: props.foldText ?? own.fold,
      empty: props.emptyText ?? own.empty,
      breaks: props.breaksText ?? own.breaks,
      removed: props.removedLabel ?? own.removed,
      added: props.addedLabel ?? own.added,
    };
  });

  const LANGUAGE_NAMES: Record<CodeLanguage, string> = {
    text: '',
    shell: 'Shell',
    powershell: 'PowerShell',
    json: 'JSON',
    yaml: 'YAML',
    toml: 'TOML',
    ini: 'INI',
    properties: 'Properties',
    xml: 'XML',
    typescript: 'TypeScript',
    javascript: 'JavaScript',
    html: 'HTML',
    css: 'CSS',
    vue: 'Vue',
    python: 'Python',
    go: 'Go',
    java: 'Java',
    kotlin: 'Kotlin',
    csharp: 'C#',
    c: 'C',
    cpp: 'C++',
    rust: 'Rust',
    ruby: 'Ruby',
    php: 'PHP',
    swift: 'Swift',
    sql: 'SQL',
    graphql: 'GraphQL',
    protobuf: 'Protobuf',
    dockerfile: 'Dockerfile',
    makefile: 'Makefile',
    nginx: 'nginx',
    markdown: 'Markdown',
    diff: 'Diff',
  };

  const lines = computed(() => diffLines(props.before, props.after));

  // A change is a run of added and removed lines together.
  const changes = computed(() => {
    let count = 0;
    let inside = false;

    for (const line of lines.value) {
      if (line.kind !== 'same' && !inside) {
        count++;
      }

      inside = line.kind !== 'same';
    }

    return count;
  });

  const open = ref(new Set<number>());
  // What a screen reader hears once a fold opens.
  const announced = ref('');

  // Other texts, other stretches: what was opened no longer means anything.
  watch(
    () => [props.before, props.after],
    () => {
      open.value = new Set();
      announced.value = '';
    },
  );

  // The lines in runs: a run of lines shown, or a fold with the lines it
  // hides, which slide open in place when it opens.
  interface Run {
    key: string;
    fold?: { id: number; count: number };
    lines: DiffLine[];
  }

  const NOTHING_OPEN: ReadonlySet<number> = new Set();

  const runs = computed<Run[]>(() => {
    const out: Run[] = [];

    for (const row of foldLines(lines.value, props.context, NOTHING_OPEN)) {
      const last = out.at(-1);

      if (row.type === 'fold') {
        out.push({
          key: `f${row.id}`,
          fold: { id: row.id, count: row.lines.length },
          lines: row.lines,
        });
      } else if (last && !last.fold) {
        last.lines.push(row);
      } else {
        out.push({ key: `l${row.old}-${row.new}`, lines: [row] });
      }
    }

    return out;
  });

  // The fold's button goes as it opens: the focus stays in the diff, and
  // a screen reader hears what came in.
  const body = ref<HTMLElement | null>(null);

  async function unfold(id: number, count: number): Promise<void> {
    open.value = new Set(open.value).add(id);
    // Emptied first: the same words twice would not be announced again.
    announced.value = '';
    await nextTick();
    announced.value = words.value.fold(count);
    body.value?.focus({ preventScroll: true });
  }

  // Each text highlighted whole, so a comment or a block over several lines
  // keeps its colour, then taken line by line.
  const beforeHtml = computed(() =>
    highlightLines(props.before, props.language),
  );
  const afterHtml = computed(() => highlightLines(props.after, props.language));

  function html(line: DiffLine): string {
    return line.kind === 'del'
      ? (beforeHtml.value[(line.old ?? 0) - 1] ?? '')
      : (afterHtml.value[(line.new ?? 0) - 1] ?? '');
  }

  // The gutters as wide as the longest number in them.
  const digits = computed(() => {
    const last = lines.value.reduce(
      (most, line) => Math.max(most, line.old ?? 0, line.new ?? 0),
      0,
    );

    return Math.max(2, String(last).length);
  });

  const meta = computed(() =>
    [
      // A language from an API may be none of ours, even `toString`.
      Object.hasOwn(LANGUAGE_NAMES, props.language)
        ? LANGUAGE_NAMES[props.language]
        : '',
      changes.value ? words.value.changes(changes.value) : '',
    ]
      .filter(Boolean)
      .join(' · '),
  );

  const SYMBOL: Record<DiffLine['kind'], string> = {
    same: '',
    add: '+',
    del: '−',
  };

  // What a copy carries before each line, as a unified diff writes it:
  // the + and − drawn in the gutter are for the eye.
  const MARK: Record<DiffLine['kind'], string> = {
    same: ' ',
    add: '+',
    del: '-',
  };

  const TAG: Record<DiffLine['kind'], string> = {
    same: 'div',
    add: 'ins',
    del: 'del',
  };
</script>

<template>
  <div
    class="c-diff-view"
    :style="{ '--_digits': digits }"
  >
    <div
      v-if="title || meta"
      class="c-diff-view__head"
    >
      <CText
        v-if="title"
        class="c-diff-view__title"
        :title="title"
        size="xs"
        mono
        >{{ title }}</CText
      >
      <span
        v-if="meta"
        class="c-diff-view__meta"
        >{{ meta }}</span
      >
    </div>

    <CResult
      v-if="changes === 0"
      class="c-diff-view__empty"
      size="sm"
      :icon="before === after ? 'check-circle' : 'info'"
      :title="before === after ? words.empty : words.breaks"
    />

    <div
      v-else
      ref="body"
      class="c-diff-view__body"
      :class="{ 'c-diff-view__body--wrap': wrap }"
      tabindex="0"
      role="group"
      :aria-label="title || meta"
    >
      <div class="c-diff-view__lines c-hl">
        <template
          v-for="run in runs"
          :key="run.key"
        >
          <button
            v-if="run.fold && !open.has(run.fold.id)"
            type="button"
            class="c-diff-view__fold"
            @click="unfold(run.fold.id, run.fold.count)"
          >
            <span class="c-diff-view__fold-label">
              <CIcon
                name="selector"
                size="sm"
              />
              {{ words.fold(run.fold.count) }}
            </span>
          </button>

          <CCollapseTransition :show="!run.fold || open.has(run.fold.id)">
            <div class="c-diff-view__run">
              <component
                :is="TAG[row.kind]"
                v-for="row in run.lines"
                :key="`${row.old}-${row.new}`"
                class="c-diff-view__row"
                :class="`c-diff-view__row--${row.kind}`"
              >
                <span
                  class="c-diff-view__num"
                  aria-hidden="true"
                  ><span>{{ row.old }}</span></span
                >
                <span
                  class="c-diff-view__num c-diff-view__num--new"
                  aria-hidden="true"
                  ><span>{{ row.new }}</span></span
                >
                <span
                  class="c-diff-view__sym"
                  aria-hidden="true"
                  >{{ SYMBOL[row.kind] }}</span
                >
                <span
                  v-if="row.kind !== 'same'"
                  class="c-diff-view__sr c-visually-hidden"
                  >{{ row.kind === 'add' ? words.added : words.removed }}:
                </span>
                <span class="c-diff-view__code"
                  ><span
                    class="c-diff-view__mark"
                    aria-hidden="true"
                    >{{ MARK[row.kind] }}</span
                  ><!-- eslint-disable-next-line vue/no-v-html --><span
                    v-html="html(row)"
                  ></span
                ></span>
              </component>
            </div>
          </CCollapseTransition>
        </template>
      </div>
    </div>

    <span
      class="c-diff-view__sr c-visually-hidden"
      aria-live="polite"
      >{{ announced }}</span
    >
  </div>
</template>

<style scoped>
  /* A layer of its own: the sticky line numbers rise over the code, never
     over what is outside the diff, such as a page's sticky bar. */
  .c-diff-view {
    position: relative;
    isolation: isolate;
    box-sizing: border-box;
    min-width: 0;
    overflow: hidden;
    font-family: var(--font-sans);
    color: var(--diff-fg);
    background: var(--diff-bg);
    border: var(--diff-frame);
    border-radius: var(--diff-radius);
  }

  .c-diff-view__head {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    min-height: var(--diff-head-h);
    padding: 0 var(--space-3);
    background: var(--diff-head-bg);
    border-bottom: var(--diff-rule);
  }

  .c-diff-view__title {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    --text-fg: currentColor;
  }

  .c-diff-view__meta {
    flex: none;
    margin-left: auto;
    font-size: var(--fs-tiny);
    letter-spacing: var(--tracking-loose);
    color: var(--diff-muted);
    text-transform: uppercase;
  }

  .c-diff-view__body {
    padding: var(--diff-body-py) 0;
    overflow-x: auto;
    font-family: var(--font-mono);
    font-size: var(--d-text-sm);
    line-height: 1.75;
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    outline-offset: calc(-1 * var(--focus-ring-width));
  }

  .c-diff-view__body:focus-visible {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-in);
  }

  /* As wide as the longest line, so a tint runs under all of it when the
     body scrolls sideways. */
  .c-diff-view__lines {
    display: grid;
    width: max-content;
    min-width: 100%;
  }

  .c-diff-view__body--wrap .c-diff-view__lines {
    width: auto;
  }

  .c-diff-view__run {
    display: grid;
  }

  .c-diff-view__row {
    --_tint: transparent;
    --_gutter: calc(var(--_digits) * 1ch + 2 * var(--diff-num-px));

    display: grid;
    grid-template-columns:
      var(--_gutter) var(--_gutter) var(--diff-sym-w)
      minmax(0, 1fr);
    color: inherit;
    text-decoration: none;
    background: var(--_tint);
  }

  .c-diff-view__row--add {
    --_tint: var(--diff-add-bg);
  }

  .c-diff-view__row--del {
    --_tint: var(--diff-del-bg);
  }

  /* The numbers and the + or − stay in view as the code scrolls sideways:
     on a ground of their own, the row's tint over the diff's. */
  .c-diff-view__num,
  .c-diff-view__sym {
    position: sticky;
    left: 0;
    z-index: 1;
    user-select: none;
    background: linear-gradient(var(--_tint), var(--_tint)), var(--diff-bg);
  }

  .c-diff-view__num {
    padding: 0 var(--diff-num-px);
    color: var(--diff-gutter-fg);
    text-align: right;
    border-right: var(--diff-rule);
  }

  .c-diff-view__num > span {
    font-size: var(--d-text-meta);
  }

  .c-diff-view__num--new {
    left: var(--_gutter);
  }

  .c-diff-view__sym {
    left: calc(var(--_gutter) * 2);
    font-weight: 600;
    text-align: center;
  }

  /* Heard, not copied with the code. */
  .c-diff-view__sr {
    user-select: none;
  }

  .c-diff-view__row--add .c-diff-view__sym {
    color: var(--diff-add-fg);
  }

  .c-diff-view__row--del .c-diff-view__sym {
    color: var(--diff-del-fg);
  }

  .c-diff-view__code {
    padding-right: var(--space-4);
    white-space: pre;
    tab-size: 2;
  }

  .c-diff-view__body--wrap .c-diff-view__code {
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }

  /* An empty line keeps its height. */
  .c-diff-view__code::after {
    content: '\200b';
  }

  /* Copied, never seen: a selection reads as a unified diff. */
  .c-diff-view__mark {
    font-size: 0;
  }

  /* Not copied with the code. */
  .c-diff-view__fold {
    display: block;
    user-select: none;
    width: 100%;
    text-align: left;
    margin: 0;
    padding: var(--diff-fold-py) var(--space-3);
    font-family: var(--font-sans);
    font-size: var(--d-text-meta);
    line-height: 1.75;
    color: var(--diff-fold-fg);
    cursor: pointer;
    background: var(--diff-fold-bg);
    border: 0;
    border-block: var(--diff-rule);
  }

  /* Its words stay in view as the lines scroll sideways. */
  .c-diff-view__fold-label {
    position: sticky;
    left: var(--space-3);
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
  }

  .c-diff-view__fold:hover {
    color: var(--diff-fold-hover-fg);
    background: var(--diff-fold-hover-bg);
  }

  .c-diff-view__fold:focus-visible {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    outline-offset: calc(-1 * var(--focus-ring-width));
    box-shadow: var(--ring-in);
  }

  /* Back to back with the frame's edge, a fold needs no rule of its own. */
  .c-diff-view__fold:first-child {
    border-top: 0;
  }

  .c-diff-view__fold:last-child {
    border-bottom: 0;
  }
</style>

<style src="../CCodeBlock/hljs.css"></style>
