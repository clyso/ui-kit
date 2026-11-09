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
  import CButton from '../CButton/CButton.vue';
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
    copyLabel?: string;

    /** What the copy button says once the code is on the clipboard. */
    copiedLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    language: 'text',
    title: undefined,
    copyable: true,
    wrap: false,
    plain: false,
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
  });

  const emit = defineEmits<{
    /** The code was put on the clipboard. */
    copy: [code: string];
  }>();

  // highlight.js escapes the source, so the result is safe to set as HTML.
  const html = computed(() => highlight(props.code, props.language));

  const copied = ref(false);

  // The button's width, measured: a translated label is longer than "Copy".
  const root = ref<HTMLElement | null>(null);
  const copyButton = ref<{ $el: HTMLElement } | null>(null);
  const copyWidth = ref(0);

  function measure(): void {
    copyWidth.value = copyButton.value?.$el.offsetWidth ?? 0;
  }

  // Measured again when the button's size changes: a web font arriving, the
  // button switched on later.
  let observer: ResizeObserver | undefined;

  onMounted(() => {
    measure();

    if (typeof ResizeObserver !== 'undefined' && root.value) {
      observer = new ResizeObserver(measure);
      observer.observe(root.value);
    }
  });

  watch(
    () => props.copyable,
    () => nextTick(measure),
  );
  watch([copied, () => props.copyLabel, () => props.copiedLabel], () =>
    nextTick(measure),
  );
  let copiedTimer: ReturnType<typeof setTimeout> | undefined;

  // The clipboard API needs a secure page; elsewhere the old way still works.
  // The field goes inside the block, not the body: under an open modal
  // dialog the body is inert, and nothing in it can be selected.
  function copyBySelection(text: string): boolean {
    const field = document.createElement('textarea');

    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    (root.value ?? document.body).append(field);
    field.select();

    const selected = field.selectionEnd - field.selectionStart === text.length;
    const done = selected && document.execCommand('copy');

    field.remove();

    return done;
  }

  async function write(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);

        return true;
      }
    } catch {
      // Refused (no permission, the page not focused): try the old way.
    }

    try {
      return copyBySelection(text);
    } catch {
      return false;
    }
  }

  async function copy(): Promise<void> {
    if (!(await write(props.code))) {
      return;
    }

    copied.value = true;
    emit('copy', props.code);
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => (copied.value = false), 1500);
  }

  onBeforeUnmount(() => {
    clearTimeout(copiedTimer);
    observer?.disconnect();
  });
</script>

<template>
  <div
    ref="root"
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
      <span class="c-code-block__title">{{ title }}</span>
    </div>

    <!-- eslint-disable-next-line vue/no-v-html -->
    <pre
      class="c-code-block__code"
      :class="{ 'c-code-block__code--wrap': wrap }"
      tabindex="0"
      v-html="html"
    ></pre>

    <CButton
      v-if="copyable"
      ref="copyButton"
      class="c-code-block__copy"
      :variant="title ? 'ghost' : 'secondary'"
      size="xs"
      :icon="copied ? 'check' : 'copy'"
      @click="copy"
    >
      <span aria-live="polite">{{ copied ? copiedLabel : copyLabel }}</span>
    </CButton>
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
    background: var(--code-bg);
    border: var(--bw-hair) solid var(--code-border);
    border-radius: var(--codeblock-radius);
  }

  .c-code-block::before {
    position: absolute;
    inset: 0 auto 0 0;
    z-index: 1;
    width: var(--codeblock-rail-width);
    content: '';
    background: var(--codeblock-rail, var(--primary));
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
    background: var(--code-bg-header);
    border-bottom: var(--bw-hair) solid var(--code-border);
  }

  .c-code-block__title {
    min-width: 0;
    overflow: hidden;
    font-size: var(--fs-xs);
    font-weight: 500;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--fg-2);
  }

  .c-code-block__code {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    overflow-x: auto;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    line-height: 1.65;
    tab-size: 2;
    color: var(--code-fg);
    white-space: pre;
    outline: none;
  }

  .c-code-block__code:focus-visible {
    box-shadow: var(--ring-in);
  }

  /* The copy button sits over the head's end, or over the first line:
     leave it room, as wide as its label. */
  .c-code-block--copyable {
    --_copy-room: calc(var(--space-2) + var(--_copy-w, 84px));
  }

  .c-code-block--copyable:not(.c-code-block--titled) > .c-code-block__code {
    padding-right: var(--_copy-room);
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
    top: calc((var(--codeblock-head-h) - 26px) / 2);
    right: var(--space-1);
  }

  /* The design system's code palette: tags and keywords gold, attributes
     teal, strings olive (lime on dark), functions blue, numbers red. */
  .c-code-block__code :deep(.hljs-tag),
  .c-code-block__code :deep(.hljs-punctuation) {
    color: var(--code-punctuation);
  }

  .c-code-block__code :deep(.hljs-name),
  .c-code-block__code :deep(.hljs-keyword),
  .c-code-block__code :deep(.hljs-section),
  .c-code-block__code :deep(.hljs-selector-tag) {
    color: var(--code-keyword);
  }

  .c-code-block__code :deep(.hljs-attr),
  .c-code-block__code :deep(.hljs-attribute),
  .c-code-block__code :deep(.hljs-type),
  .c-code-block__code :deep(.hljs-title.class_) {
    color: var(--code-type);
  }

  .c-code-block__code :deep(.hljs-string),
  .c-code-block__code :deep(.hljs-bullet) {
    color: var(--code-string);
  }

  .c-code-block__code :deep(.hljs-subst),
  .c-code-block__code :deep(.hljs-variable),
  .c-code-block__code :deep(.hljs-template-variable) {
    color: var(--code-string-escape);
  }

  .c-code-block__code :deep(.hljs-title.function_),
  .c-code-block__code :deep(.hljs-built_in) {
    color: var(--code-function);
  }

  .c-code-block__code :deep(.hljs-number),
  .c-code-block__code :deep(.hljs-literal) {
    color: var(--code-number);
  }

  .c-code-block__code :deep(.hljs-operator) {
    color: var(--code-operator);
  }

  .c-code-block__code :deep(.hljs-comment),
  .c-code-block__code :deep(.hljs-meta) {
    font-style: italic;
    color: var(--code-comment);
  }
</style>
