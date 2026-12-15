<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
  } from 'vue';
  import type { TextareaHTMLAttributes } from 'vue';
  import { joinIds, useFieldControl } from '../../composables/useField';
  import { useFormState } from '../../composables/useFormState';

  // Attributes go to the <textarea> itself: `maxlength`, `name`, `autofocus`.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`TextareaHTMLAttributes`) go to its `<textarea>`.
  interface Props extends /* @vue-ignore */ Omit<
    TextareaHTMLAttributes,
    'rows' | 'placeholder' | 'readonly' | 'disabled'
  > {
    /** How many lines of text the empty box is tall. */
    rows?: number;

    /**
     * Makes the box grow with its text up to this many lines; after that, it
     * scrolls. When it is left out, the box is `rows` lines tall and the user
     * can drag it taller.
     */
    maxRows?: number;

    /**
     * Uses the code font and turns off the spell check. Use it for pasted
     * configuration, YAML, CSV or commands.
     */
    mono?: boolean;

    /**
     * Grey text shown while the box is empty. Use it for an example value,
     * not for an instruction, and never instead of a label.
     */
    placeholder?: string;

    /**
     * The text is shown and can be focused, scrolled and copied, but not
     * edited.
     */
    readonly?: boolean;

    /**
     * Turns the textarea off: it looks dimmed, cannot take focus, and its
     * value is not sent with the form.
     */
    disabled?: boolean;

    /**
     * Marks the text as wrong: the box gets a red frame, and screen readers
     * hear that the value is invalid (`aria-invalid`). Use it for a textarea
     * outside a `CField`; inside a field, the field's `error` does this.
     */
    invalid?: boolean;

    /**
     * The name that screen readers announce for a textarea with no visible
     * label. Inside a `CField`, the field's label names it.
     */
    ariaLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    rows: 3,
    maxRows: undefined,
    mono: false,
    placeholder: undefined,
    readonly: false,
    disabled: false,
    invalid: false,
    ariaLabel: undefined,
  });

  // The form's disabled and read-only states reach the control here.
  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));

  /** The text in the textarea. */
  const model = defineModel<string>({ default: '' });

  const {
    fieldId,
    fieldInvalid,
    fieldDescribedBy,
    fieldRequired,
    fieldLabelled,
  } = useFieldControl();

  const textarea = ref<HTMLTextAreaElement | null>(null);
  const isInvalid = computed(() => props.invalid || fieldInvalid.value);
  const grows = computed(() => props.maxRows !== undefined);

  // Grows from `rows` to `maxRows` lines: measured from the content, since a
  // textarea has no height that follows its text on its own.
  function fit(): void {
    const element = textarea.value;

    if (!element || !grows.value) {
      return;
    }

    const style = getComputedStyle(element);
    const line = parseFloat(style.lineHeight) || 20;
    const chrome =
      parseFloat(style.paddingTop) +
      parseFloat(style.paddingBottom) +
      parseFloat(style.borderTopWidth) +
      parseFloat(style.borderBottomWidth);
    const min = line * props.rows + chrome;
    const max = line * (props.maxRows ?? props.rows) + chrome;

    // scrollHeight counts the padding but not the border.
    const border =
      parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);

    element.style.height = 'auto';

    const content = element.scrollHeight + border;

    element.style.height = `${Math.min(max, Math.max(min, content))}px`;
    element.style.overflowY =
      content > element.clientHeight + border ? 'auto' : 'hidden';
  }

  // As native `v-model` does, the value goes out once a word is composed
  // (an IME), not with every keystroke that builds it. Meanwhile the field
  // is drawn with the word as it stands, so drawing it again (any prop of
  // the parent's changing) does not put the value before it back.
  const composing = ref(false);
  const composed = ref('');

  // A refused or changed value is put back: Vue does not touch a field
  // whose binding did not change.
  function onInput(event: Event): void {
    const element = event.target as HTMLTextAreaElement;

    if (composing.value) {
      composed.value = element.value;
    } else {
      model.value = element.value;
      void nextTick(() => {
        const value = model.value ?? '';

        if (element.value !== String(value)) {
          element.value = String(value);
          fit();
        }
      });
    }

    fit();
  }

  function onCompositionStart(event: CompositionEvent): void {
    composed.value = (event.target as HTMLTextAreaElement).value;
    composing.value = true;
  }

  function onCompositionEnd(event: CompositionEvent): void {
    composing.value = false;
    onInput(event);
  }

  watch(model, () => nextTick(fit));
  watch(
    () => [isInvalid.value, isDisabled.value],
    () => nextTick(fit),
  );

  // Re-measured when the box changes size: shown after being mounted
  // hidden, a wider border in error, a narrower column.
  let resizeObserver: ResizeObserver | undefined;
  let fittedWidth = -1;

  onMounted(() => {
    fit();

    if (!textarea.value || typeof ResizeObserver === 'undefined') {
      return;
    }

    resizeObserver = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0;

      if (width !== fittedWidth) {
        fittedWidth = width;
        fit();
      }
    });
    resizeObserver.observe(textarea.value);
  });

  onBeforeUnmount(() => resizeObserver?.disconnect());

  defineExpose({
    /** Moves the focus into the textarea, with the text cursor in it. */
    focus: () => textarea.value?.focus(),
    /** Selects the whole text. */
    select: () => textarea.value?.select(),
  });
</script>

<template>
  <textarea
    v-bind="$attrs"
    :id="fieldId ?? ($attrs.id as string | undefined)"
    ref="textarea"
    class="c-textarea"
    :class="{
      'c-textarea--mono': mono,
      'c-textarea--grows': grows,
      'c-textarea--invalid': isInvalid,
    }"
    :value="composing ? composed : model"
    :rows="rows"
    :placeholder="placeholder"
    :readonly="isReadonly"
    :disabled="isDisabled"
    :spellcheck="mono ? false : undefined"
    :required="fieldRequired || ($attrs.required as boolean | undefined)"
    :aria-invalid="isInvalid || undefined"
    :aria-describedby="joinIds(fieldDescribedBy, $attrs['aria-describedby'])"
    :aria-label="fieldLabelled ? undefined : ariaLabel"
    @input="onInput"
    @compositionstart="onCompositionStart"
    @compositionend="onCompositionEnd"
  ></textarea>
</template>

<style scoped>
  .c-textarea {
    display: block;
    box-sizing: border-box;
    width: 100%;
    min-height: var(--inp-textarea-min-h);
    margin: 0;
    padding: var(--d-input-py) var(--d-input-px);
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    line-height: 1.5;
    color: var(--inp-fg);
    resize: vertical;
    background: var(--inp-bg);
    border: var(--inp-border-width) solid var(--inp-border);
    border-radius: var(--inp-radius);
    outline: none;
    transition:
      border-color var(--dur-base) var(--ease-precise),
      background-color var(--dur-base) var(--ease-precise),
      box-shadow var(--dur-base) var(--ease-precise);
  }

  .c-textarea::placeholder {
    color: var(--inp-placeholder-fg);
    opacity: 1;
  }

  .c-textarea:hover {
    background: var(--inp-bg-hover);
    border-color: var(--inp-border-hover);
  }

  .c-textarea:focus {
    background: var(--inp-bg-focus);
    border-color: var(--inp-border-focus);
    box-shadow: var(--ring-out);
  }

  /* Growing with the text, it needs no handle and starts at its rows. */
  .c-textarea--grows {
    min-height: 0;
    overflow-y: hidden;
    resize: none;
  }

  /* Read-only takes no typing: an arrow, not a text caret. */
  .c-textarea[readonly] {
    cursor: default;
  }

  .c-textarea--mono {
    font-family: var(--font-mono);
    font-size: var(--d-text-sm);
  }

  .c-textarea--invalid,
  .c-textarea--invalid:hover,
  .c-textarea--invalid:focus {
    border-color: var(--inp-border-error);
    border-style: var(--inp-error-border-style);
    border-width: var(--inp-error-border-width);
  }

  .c-textarea--invalid:focus {
    box-shadow: var(--ring-out-error);
  }

  .c-textarea:read-only:not(:disabled),
  .c-textarea:read-only:not(:disabled):hover {
    background: var(--inp-bg);
    border-color: var(--inp-border);
  }

  .c-textarea:disabled,
  .c-textarea:disabled:hover {
    color: var(--inp-fg-disabled);
    cursor: not-allowed;
    background: var(--inp-bg-disabled);
    border-color: var(--inp-border);
    border-style: var(--inp-disabled-border-style);
    box-shadow: none;
  }

  @media (forced-colors: active) {
    .c-textarea:focus {
      outline: var(--focus-ring-width) solid Highlight;
    }
  }
</style>
