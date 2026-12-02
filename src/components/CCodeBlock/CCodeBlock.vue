<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
  } from 'vue';
  import type { CodeLanguage } from '../../types/code';
  import CCopyButton from '../CCopyButton/CCopyButton.vue';
  import CText from '../CText/CText.vue';
  import { highlight } from './highlight';

  interface Props {
    /** The code, as it is copied. */
    code: string;

    /**
     * How it is coloured. `text` (the default) leaves it plain: a command's
     * output, a key. `vue` is markup whose bindings read as TypeScript.
     */
    language?: CodeLanguage;

    /**
     * A strip above the code naming it ("Install the agent", a file name),
     * with the copy button at its end. Left out, the button floats in the
     * corner.
     */
    title?: string;

    /** A copy button. Off for code that is shown, not run. */
    copyable?: boolean;

    /** Long lines break instead of scrolling sideways: a key, a token. */
    wrap?: boolean;

    /**
     * No accent rail on the left: a block inside a card or an alert that
     * already has one.
     */
    plain?: boolean;

    /** The copy button's label. */
    copyText?: string;

    /** What the copy button says once the code is on the clipboard. */
    copiedText?: string;

    /** What the copy button announces for a moment when the browser refused the clipboard. */
    failedText?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    language: 'text',
    title: undefined,
    copyable: true,
    wrap: false,
    plain: false,
    copyText: 'Copy',
    copiedText: 'Copied',
    failedText: 'Couldn’t copy',
  });

  const emit = defineEmits<{
    /** The code was put on the clipboard. */
    copy: [code: string];
  }>();

  // highlight.js escapes the source, so the result is safe to set as HTML.
  const html = computed(() => highlight(props.code, props.language));

  // The button's width, measured: a translated label is longer than "Copy".
  // The button keeps the width of its longer label, so only its own resize
  // (a font arriving, the labels changed) or its coming back moves it.
  const copyButton = ref<{ $el: HTMLElement } | null>(null);
  const copyWidth = ref(0);

  function measure(): void {
    copyWidth.value = copyButton.value?.$el.offsetWidth ?? 0;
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
    :style="copyWidth ? { '--_copy-w': `${copyWidth}px` } : undefined"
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

    <CCopyButton
      v-if="copyable"
      ref="copyButton"
      class="c-code-block__copy"
      :value="code"
      :label="copyText"
      :copied-text="copiedText"
      :failed-text="failedText"
      :variant="title ? 'ghost' : 'soft'"
      size="xs"
      @copy="emit('copy', code)"
    />
  </div>
</template>

<style scoped>
  /* One code ground in a hairline frame; the accent rail is a straight bar
     over the whole height, frame included, as the alert's stripe. */
  .c-code-block {
    position: relative;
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
    outline: 2px solid transparent;
    outline-offset: -2px;
  }

  .c-code-block__code:focus-visible {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-in);
  }

  /* The copy button sits over the head's end, or over the first line:
     leave it room, as wide as its label. Without a head the room is kept
     outside the scroller, so a long first line ends before the button
     instead of running under it. */
  .c-code-block--copyable {
    --_copy-room: calc(var(--space-2) + var(--_copy-w, 84px));
  }

  .c-code-block--copyable:not(.c-code-block--titled) > .c-code-block__code {
    padding-right: 0;
    margin-right: var(--_copy-room);
  }

  .c-code-block__code--wrap {
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }

  .c-code-block__copy {
    position: absolute;
    top: var(--space-2);
    right: var(--space-2);
  }

  .c-code-block--titled > .c-code-block__copy {
    /* Centred on the head, whatever the button's height. */
    top: calc(var(--codeblock-head-h) / 2);
    translate: 0 -50%;
    right: var(--space-1);
  }
</style>

<style src="./hljs.css"></style>
