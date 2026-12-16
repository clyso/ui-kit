<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useLocale } from '../../i18n/useLocale';
  import type { CodeLanguage } from '../../types/code';
  import CCopyButton from '../CCopyButton/CCopyButton.vue';
  import CText from '../CText/CText.vue';
  import { highlight } from './highlight';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ Omit<
    HTMLAttributes,
    'title' | 'onCopy'
  > {
    /** The code to show. The copy button copies exactly this text. */
    code: string;

    /**
     * The language used to colour the code (syntax highlighting). `text`, the
     * default, shows it plain, which suits a command's output or a key.
     * `vue` colours a Vue template and its bindings (`:prop`, `@event`) as
     * TypeScript.
     */
    language?: CodeLanguage;

    /**
     * A heading shown in a strip above the code, such as "Install the agent"
     * or a file name. The copy button sits at the end of this strip. Without
     * a title, the button floats over the top-right corner of the code. A
     * long first line can then be scrolled out from under the button, and
     * with `wrap` the text flows around it.
     */
    title?: string;

    /**
     * Shows the copy button. Turn it off for code that the user only reads
     * and does not run or paste.
     */
    copyable?: boolean;

    /**
     * Breaks long lines onto the next line instead of scrolling them
     * sideways. Useful for a long key or token.
     */
    wrap?: boolean;

    /**
     * Hides the coloured bar (accent rail) on the left edge. Use it for a
     * block inside a card or an alert that already has its own.
     */
    plain?: boolean;

    /**
     * The copy button's label. When left out, the text comes from the locale
     * ("Copy" in English).
     */
    copyText?: string;

    /**
     * What the copy button says after the code is copied to the clipboard.
     * When left out, the text comes from the locale ("Copied" in English).
     */
    copiedText?: string;

    /**
     * What the copy button says for a moment when the browser does not allow
     * copying to the clipboard. When left out, the text comes from the locale
     * ("Couldn’t copy" in English).
     */
    failedText?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    language: 'text',
    title: undefined,
    copyable: true,
    wrap: false,
    plain: false,
    copyText: undefined,
    copiedText: undefined,
    failedText: undefined,
  });

  const emit = defineEmits<{
    /** Fires after the code is copied to the clipboard. Receives the code. */
    copy: [code: string];
  }>();

  const locale = useLocale();
  const copyLabel = computed(
    () => props.copyText ?? locale.value.codeBlock.copy,
  );
  const copiedLabel = computed(
    () => props.copiedText ?? locale.value.common.copied,
  );
  const failedLabel = computed(
    () => props.failedText ?? locale.value.common.copyFailed,
  );

  // highlight.js escapes the source, so the result is safe to set as HTML.
  const html = computed(() => highlight(props.code, props.language));

  // The button's size, measured: a translated label is longer than "Copy".
  // The button keeps the width of its longer label, so only its own resize
  // (a font arriving, the labels changed) or its coming back moves it.
  const copyButton = ref<{ $el: HTMLElement } | null>(null);
  const copySize = ref({ width: 0, height: 0 });

  function measure(): void {
    const button = copyButton.value?.$el;

    copySize.value = {
      width: button?.offsetWidth ?? 0,
      height: button?.offsetHeight ?? 0,
    };
  }

  let observer: ResizeObserver | undefined;

  function observe(): void {
    measure();
    observer?.disconnect();

    const button = copyButton.value?.$el;

    if (typeof ResizeObserver !== 'undefined' && button instanceof Element) {
      observer ??= new ResizeObserver(measure);
      observer.observe(button);
    }
  }

  onMounted(observe);
  watch(
    () => props.copyable,
    () => nextTick(observe),
  );

  onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div
    class="c-code-block"
    :class="{
      'c-code-block--plain': plain,
      'c-code-block--titled': title,
      'c-code-block--copyable': copyable,
    }"
    :style="
      copySize.width
        ? {
            '--_copy-w': `${copySize.width}px`,
            '--_copy-h': `${copySize.height}px`,
          }
        : undefined
    "
  >
    <div
      v-if="title"
      class="c-code-block__head"
    >
      <CText
        class="c-code-block__title"
        size="sm"
        >{{ title }}</CText
      >
    </div>

    <!-- eslint-disable-next-line vue/no-v-html -->
    <pre
      class="c-code-block__code c-hl"
      :class="{ 'c-code-block__code--wrap': wrap }"
      tabindex="0"
      v-html="html"
    ></pre>

    <div
      v-if="copyable"
      class="c-code-block__copy"
    >
      <CCopyButton
        ref="copyButton"
        :value="code"
        :label="copyLabel"
        :copied-text="copiedLabel"
        :failed-text="failedLabel"
        :variant="title ? 'ghost' : 'soft'"
        size="xs"
        @copy="emit('copy', code)"
      />
    </div>
  </div>
</template>

<style scoped>
  /* One code ground in a hairline frame; the accent rail is a straight bar
     over the whole height, frame included, as the alert's stripe. A layer
     of its own: the rail's z-index never lifts it over what is outside
     the block, such as a page's sticky bar. */
  .c-code-block {
    position: relative;
    isolation: isolate;
    box-sizing: border-box;
    min-width: 0;
    overflow: hidden;
    font-family: var(--font-sans);
    background: var(--codeblock-bg);
    border: var(--bw-hair) solid var(--codeblock-border);
    border-radius: var(--codeblock-radius);
  }

  .c-code-block::before {
    position: absolute;
    inset: 0 auto 0 0;
    z-index: 1;
    width: var(--codeblock-rail-width);
    content: '';
    background: var(--codeblock-rail);
  }

  .c-code-block--plain::before {
    display: none;
  }

  .c-code-block__head {
    display: flex;
    align-items: center;
    height: var(--codeblock-head-h);
    padding: 0 var(--space-3);
    padding-right: var(--_copy-room, var(--space-3));
    background: var(--codeblock-head-bg);
    border-bottom: var(--bw-hair) solid var(--codeblock-border);
  }

  .c-code-block__title {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    --text-fg: var(--codeblock-title-fg);
  }

  .c-code-block__code {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    overflow-x: auto;
    font-family: var(--font-mono);
    font-size: var(--d-text-sm);
    line-height: 1.65;
    tab-size: 2;
    color: var(--codeblock-fg);
    white-space: pre;
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    outline-offset: calc(-1 * var(--focus-ring-width));
  }

  .c-code-block__code:focus-visible {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-in);
  }

  .c-code-block__code--wrap {
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }

  /* The copy button sits at the head's end, which keeps it room as wide as
     its label. Without a head it floats over the code's top corner, on a
     patch of the code's ground: every line keeps the block's whole width,
     and only the first runs under the button. */
  .c-code-block--copyable {
    --_copy-room: calc(
      var(--space-2) + var(--_copy-w, var(--codeblock-copy-w))
    );
  }

  /* The scroll runs that room further, so the last characters of a long
     first line come out from under the button. */
  .c-code-block--copyable:not(.c-code-block--titled) > .c-code-block__code {
    padding-right: calc(var(--_copy-room) + var(--space-2));
  }

  /* A line that wraps flows round the button instead. The float stands
     where the button stands in the code's box: as wide, and as low. */
  .c-code-block--copyable:not(.c-code-block--titled)
    > .c-code-block__code--wrap {
    padding-right: var(--space-4);
  }

  .c-code-block--copyable:not(.c-code-block--titled)
    > .c-code-block__code--wrap::before {
    float: right;
    width: var(--_copy-w, var(--codeblock-copy-w));
    height: calc(
      var(--_copy-h, var(--codeblock-copy-h)) + var(--space-2) - var(--space-3)
    );
    content: '';
  }

  /* The patch runs from the button to the block's edges, so no scrap of
     the first line shows past it; it ends where the button ends, clear of
     the second. */
  .c-code-block__copy {
    position: absolute;
    top: 0;
    right: 0;
    display: flex;
    padding: var(--space-2) var(--space-2) 0;
    background: var(--codeblock-bg);
    border-end-start-radius: var(--radius-md);
  }

  /* The code's focus ring runs along the block's top and right edges: while
     it shows, the patch stands inside it, the button where it was. */
  .c-code-block:not(.c-code-block--titled):has(
      > .c-code-block__code:focus-visible
    )
    > .c-code-block__copy {
    top: var(--focus-ring-width);
    right: var(--focus-ring-width);
    padding: calc(var(--space-2) - var(--focus-ring-width))
      calc(var(--space-2) - var(--focus-ring-width)) 0;
  }

  .c-code-block--titled > .c-code-block__copy {
    /* Centred on the head above its rule, whatever the button's height. */
    top: calc((var(--codeblock-head-h) - var(--bw-hair)) / 2);
    translate: 0 -50%;
    right: var(--space-1);
    padding: 0;
    background: none;
  }
</style>

<style src="./hljs.css"></style>
