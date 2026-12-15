<script setup lang="ts">
  import {
    computed,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
    type StyleValue,
  } from 'vue';
  import { joinIds, useFieldControl } from '../../composables/useField';
  import { controlAttrs, type InputAttributes } from '../../helpers/attrs';
  import CIcon from '../CIcon/CIcon.vue';
  import FieldToken from '../CSelect/FieldToken.vue';
  import { useRemovedStatus } from '../CSelect/removedStatus';
  import { useTokenCursor } from '../CSelect/tokenCursor';
  import { useFormState } from '../../composables/useFormState';
  import { useLocale } from '../../i18n/useLocale';

  // Attributes (a class, a test id) go to the box, which is what a layout
  // places and a test clicks.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`InputHTMLAttributes`) go to the `<input>` that takes
  // the next tag, `class` and `style` to the box around it.
  const props = withDefaults(
    defineProps<
      /* @vue-ignore */ Omit<
        InputAttributes,
        'placeholder' | 'max' | 'size' | 'disabled' | 'readonly'
      > & {
        /**
         * Grey text shown in the empty field. It says what a tag is, such as
         * "Add a tag…".
         */
        placeholder?: string;

        /**
         * A function that checks the typed text when the user presses Enter.
         * Return a message to refuse the tag; the message goes to
         * `v-model:error`. Return nothing (or `true`) to accept the tag. While
         * a message is shown, the text is checked again on every change, so
         * the message disappears as soon as the text is right.
         */
        validate?: (tag: string, tags: string[]) => string | true | undefined;

        /**
         * A function that returns the message for a tag that is already in the
         * list. When it is left out, the message comes from the current
         * language ("“staging” is already in the list." in English).
         */
        duplicateMessage?: (tag: string) => string;

        /**
         * The largest number of tags. Once the field holds that many, it stops
         * taking typing.
         */
        max?: number;

        /** Adds a button at the end that removes all the tags. */
        clearable?: boolean;

        /**
         * The height of the field. `md` follows the density. Use `sm` (30 px)
         * for a filter in a toolbar, `lg` (44 px) for a prominent field, and
         * `touch` (44 px) where the user taps with a finger.
         */
        size?: 'sm' | 'md' | 'lg' | 'touch';

        /**
         * Turns the tag input off: it looks dimmed and cannot take focus. The
         * tags stay readable.
         */
        disabled?: boolean;

        /**
         * The tag input looks normal and can take focus, but no tag can be
         * added or removed. Use it for tags that the user may read and copy
         * but not edit.
         */
        readonly?: boolean;

        /**
         * Marks the value as wrong: the field gets a red frame, and screen
         * readers hear that the value is invalid (`aria-invalid`). Use it for
         * a tag input outside a `CField`; inside a field, the field's `error`
         * does this.
         */
        invalid?: boolean;

        /**
         * The name that screen readers announce for a tag input with no
         * visible label. Inside a `CField`, the field's label names it.
         */
        ariaLabel?: string;

        /**
         * The word that screen readers announce for a tag's remove button,
         * before the tag. When it is left out, the text comes from the current
         * language ("Remove staging" in English).
         */
        removeLabel?: string;

        /**
         * The word that screen readers announce when a tag is removed, before
         * the tag. When it is left out, the text comes from the current
         * language ("Removed staging" in English).
         */
        removedLabel?: string;

        /**
         * The name that screen readers announce for the clear button. When it
         * is left out, the text comes from the current language ("Clear" in
         * English).
         */
        clearLabel?: string;
      }
    >(),
    {
      placeholder: undefined,
      validate: undefined,
      duplicateMessage: undefined,
      max: undefined,
      clearable: false,
      size: 'md',
      disabled: false,
      readonly: false,
      invalid: false,
      ariaLabel: undefined,
      removeLabel: undefined,
      removedLabel: undefined,
      clearLabel: undefined,
    },
  );

  const locale = useLocale();

  // A word given as a prop goes before the tag; the locale's words the
  // whole phrase.
  const removeName = (tag: string) =>
    props.removeLabel !== undefined
      ? `${props.removeLabel} ${tag}`
      : locale.value.tagInput.remove(tag);
  const removedText = (tag: string) =>
    props.removedLabel !== undefined
      ? `${props.removedLabel} ${tag}`
      : locale.value.tagInput.removed(tag);
  const clearName = computed(
    () => props.clearLabel ?? locale.value.common.clear,
  );

  // The form's disabled and read-only states reach the control here.
  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));
  // Read-only (in a read-only form): the tags show and the field takes the
  // focus, but nothing is added or taken out.
  const isLocked = computed(() => isDisabled.value || isReadonly.value);

  /** The list of tags, in the order they were added. */
  const model = defineModel<string[]>({ default: () => [] });

  /**
   * The message that says why the typed text was refused, or `''`. Bind it
   * to the `error` of the `CField`, so that the message appears in the same
   * place as for every other control.
   */
  const error = defineModel<string>('error', { default: '' });

  const emit = defineEmits<{
    /** Emitted when the user adds a tag with Enter. */
    add: [tag: string];
    /**
     * Emitted when a tag is removed with its × button or the keyboard. The
     * clear button emits `clear` instead.
     */
    remove: [tag: string];
    /** Emitted when the user removes all the tags with the clear button. */
    clear: [];
  }>();

  defineSlots<{
    /**
     * Your own content for a tag in place of its plain text, such as a key
     * in bold or an icon. `tag` is the text and `index` its place in the list.
     */
    tag?: (props: { tag: string; index: number }) => unknown;
  }>();

  const {
    fieldId,
    fieldInvalid,
    fieldDescribedBy,
    fieldRequired,
    fieldLabelled,
    fieldFormChecked,
    reportError,
  } = useFieldControl();

  const input = ref<HTMLInputElement | null>(null);

  // What is typed and not yet a tag. A click elsewhere keeps it.
  const text = ref('');

  const { said, announce } = useRemovedStatus();
  // The tag ← and → walk to, to take one out of the middle.
  const { cursor, moveTo: moveCursor } = useTokenCursor(
    () => model.value,
    announce,
  );

  // A refused text marks the box even with `v-model:error` left unbound.
  const isInvalid = computed(
    () => props.invalid || fieldInvalid.value || error.value !== '',
  );
  const isFull = computed(
    () => props.max !== undefined && model.value.length >= props.max,
  );
  const showsClear = computed(
    () => props.clearable && !isLocked.value && model.value.length > 0,
  );
  const shownPlaceholder = computed(() =>
    model.value.length > 0 ? undefined : props.placeholder,
  );

  // The input after the tags is as wide as its text, so it wraps to a new
  // line only when what is typed no longer fits beside them.
  const inputWidth = computed(
    () => `${(text.value || shownPlaceholder.value || '').length + 1}ch`,
  );

  function check(tag: string): string {
    if (model.value.includes(tag)) {
      return (props.duplicateMessage ?? locale.value.tagInput.duplicate)(tag);
    }

    const verdict = props.validate?.(tag, model.value);

    return typeof verdict === 'string' ? verdict : '';
  }

  function commit(): void {
    const tag = text.value.trim();

    if (tag === '' || isFull.value) {
      return;
    }

    const message = check(tag);

    error.value = message;

    if (message) {
      return;
    }

    model.value = [...model.value, tag];
    text.value = '';
    emit('add', tag);
  }

  function removeAt(index: number): void {
    const tag = model.value[index];

    if (tag === undefined) {
      return;
    }

    model.value = model.value.filter((_, at) => at !== index);
    announce(removedText(tag));
    emit('remove', tag);
  }

  function clear(): void {
    model.value = [];
    cursor.value = null;
    emit('clear');
    input.value?.focus();
  }

  // Once a message is shown it follows the text, and the tags: taking out
  // the tag a repeat named lets the repeat in.
  function recheck(): void {
    if (error.value) {
      const tag = text.value.trim();

      error.value = tag === '' ? '' : check(tag);
    }
  }

  function onInput(event: Event): void {
    text.value = (event.target as HTMLInputElement).value;
    cursor.value = null;
    recheck();
  }

  watch(model, (tags) => {
    if (cursor.value !== null && cursor.value >= tags.length) {
      cursor.value = tags.length > 0 ? tags.length - 1 : null;
    }

    recheck();
  });

  // Text typed and not yet a tag is not lost when the form around the field
  // is sent: it goes in first. Refused, it stops the send, and the field
  // shows why. Outside a form nothing of this happens.
  const refusedOnSubmit = ref(false);

  watch(error, (message) => {
    if (!refusedOnSubmit.value) {
      return;
    }

    if (!message) {
      refusedOnSubmit.value = false;
    }

    reportError(message || undefined);
  });

  // On the document, in capture: before the form's own `submit` listeners
  // (a `CForm`'s check, the page's save) see the values.
  function onFormSubmit(event: Event): void {
    const form = input.value?.form;

    if (
      !form ||
      event.target !== form ||
      isLocked.value ||
      text.value.trim() === ''
    ) {
      return;
    }

    commit();

    if (!error.value) {
      return;
    }

    refusedOnSubmit.value = true;
    // At once: a `CForm` checks the field next, in this same event.
    reportError(error.value);

    // A `CForm` counts the message as the field's error: it stops the send
    // and moves the focus itself, with its other fields checked too.
    if (!fieldFormChecked.value) {
      event.preventDefault();
      event.stopImmediatePropagation();
      input.value?.focus();
    }
  }

  onMounted(() => document.addEventListener('submit', onFormSubmit, true));
  onBeforeUnmount(() =>
    document.removeEventListener('submit', onFormSubmit, true),
  );

  // ← walks back into the tags, → forward and out to the text; Backspace
  // or Delete takes the tag under the cursor. True when the key was used.
  function onCursorKey(event: KeyboardEvent, at: number): boolean {
    const count = model.value.length;

    // Shift on its way to Shift+Tab keeps the cursor where it is.
    if (['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) {
      return true;
    }

    switch (event.key) {
      case 'ArrowLeft':
        moveCursor(Math.max(0, at - 1));
        break;

      case 'ArrowRight':
        moveCursor(at + 1 < count ? at + 1 : null);
        break;

      case 'Backspace':

      case 'Delete': {
        removeAt(at);

        const left = count - 1;

        cursor.value =
          left === 0
            ? null
            : event.key === 'Backspace'
              ? Math.max(0, at - 1)
              : Math.min(at, left - 1);
        break;
      }

      default:
        cursor.value = null;

        return false;
    }

    event.preventDefault();

    return true;
  }

  function onKeydown(event: KeyboardEvent): void {
    // Enter belongs to an IME while a word is composed.
    if (isReadonly.value || event.isComposing || event.keyCode === 229) {
      return;
    }

    if (cursor.value !== null && onCursorKey(event, cursor.value)) {
      return;
    }

    if (event.key === 'Enter') {
      // Enter adds a tag; it never submits the form around the field.
      event.preventDefault();
      commit();

      return;
    }

    const target = event.target as HTMLInputElement;
    const atStart = target.selectionStart === 0 && target.selectionEnd === 0;
    const count = model.value.length;

    if (!atStart || count === 0 || text.value !== '') {
      return;
    }

    if (event.key === 'Backspace') {
      event.preventDefault();
      removeAt(count - 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      moveCursor(count - 1);
    }
  }

  // A press anywhere in the box puts the caret in the text, as in an input.
  function onBoxPointerDown(event: PointerEvent): void {
    const target = event.target as Element;

    if (isLocked.value) {
      return;
    }

    // A tag's × takes it out and leaves the focus where it was.
    if (target.closest('.c-token__remove')) {
      event.preventDefault();

      return;
    }

    if (target.closest('button')) {
      return;
    }

    if (event.target !== input.value) {
      event.preventDefault();
      input.value?.focus();
    }
  }

  function onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;

    if (!next || !(event.currentTarget as Node).contains(next)) {
      cursor.value = null;
    }
  }

  defineExpose({
    /** Moves the focus into the tag input. */
    focus: () => input.value?.focus(),
  });
</script>

<template>
  <div
    class="c-tag-input"
    :style="$attrs.style as StyleValue"
    :class="[
      $attrs.class,
      `c-tag-input--${size}`,
      {
        'c-tag-input--invalid': isInvalid,
        'c-tag-input--disabled': isDisabled,
      },
    ]"
    @pointerdown="onBoxPointerDown"
    @focusout="onFocusOut"
  >
    <div class="c-tag-input__tags">
      <FieldToken
        v-for="(tag, index) in model"
        :key="`${index}:${tag}`"
        :cursor="index === cursor"
        :removable="!isLocked"
        :remove-label="removeName(tag)"
        :disabled="isDisabled"
        @remove="removeAt(index)"
      >
        <slot
          name="tag"
          :tag="tag"
          :index="index"
          >{{ tag }}</slot
        >
      </FieldToken>
      <span
        class="c-visually-hidden"
        role="status"
        >{{ said }}</span
      >

      <input
        v-bind="controlAttrs($attrs)"
        :id="fieldId ?? ($attrs.id as string | undefined)"
        ref="input"
        class="c-tag-input__input"
        type="text"
        autocomplete="off"
        enterkeyhint="enter"
        :aria-invalid="isInvalid || undefined"
        :aria-required="fieldRequired || undefined"
        :aria-describedby="
          joinIds(fieldDescribedBy, $attrs['aria-describedby'])
        "
        :aria-label="fieldLabelled ? undefined : ariaLabel"
        :value="text"
        :placeholder="shownPlaceholder"
        :disabled="isDisabled"
        :tabindex="isDisabled ? -1 : undefined"
        :readonly="isFull || isReadonly"
        :aria-readonly="isReadonly || undefined"
        :style="{ width: inputWidth }"
        @input="onInput"
        @keydown="onKeydown"
      />
    </div>

    <button
      v-if="showsClear"
      type="button"
      class="c-tag-input__clear"
      :aria-label="clearName"
      @click="clear"
    >
      <CIcon name="x" />
    </button>
  </div>
</template>

<style scoped>
  /* The box and the tokens are the multiple select's, token for token: the
     two must read as one kind of field. */
  .c-tag-input {
    --_h: var(--d-input-h);
    --_px: var(--d-input-px);
    --icon-size: var(--inp-affix-icon);

    display: flex;
    box-sizing: border-box;
    gap: var(--inp-affix-inset);
    align-items: center;
    min-width: 0;
    min-height: var(--_h);
    padding: 0 var(--_px);
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: var(--inp-fg);
    cursor: text;
    background: var(--inp-bg);
    border: var(--inp-border-width) solid var(--inp-border);
    border-radius: var(--inp-radius);
    transition:
      border-color var(--dur-base) var(--ease-precise),
      background-color var(--dur-base) var(--ease-precise),
      box-shadow var(--dur-base) var(--ease-precise);
  }

  .c-tag-input:hover {
    background: var(--inp-bg-hover);
    border-color: var(--inp-border-hover);
  }

  .c-tag-input:focus-within {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    background: var(--inp-bg-focus);
    border-color: var(--inp-border-focus);
    box-shadow: var(--ring-out);
  }

  .c-tag-input--invalid,
  .c-tag-input--invalid:hover,
  .c-tag-input--invalid:focus-within {
    border-color: var(--inp-border-error);
    border-style: var(--inp-error-border-style);
    border-width: var(--inp-error-border-width);
  }

  .c-tag-input--invalid:focus-within {
    box-shadow: var(--ring-out-error);
  }

  .c-tag-input--disabled,
  .c-tag-input--disabled:hover {
    color: var(--inp-fg-disabled);
    cursor: not-allowed;
    background: var(--inp-bg-disabled);
    border-color: var(--inp-border);
    border-style: var(--inp-disabled-border-style);
    box-shadow: none;
  }

  .c-tag-input--sm {
    --_h: var(--inp-h-sm);
    --_px: var(--inp-px-sm);

    font-size: var(--inp-font-sm);
  }

  .c-tag-input--lg {
    --_h: var(--inp-h-lg);
    --_px: var(--inp-px-lg);

    font-size: var(--inp-font-lg);
  }

  .c-tag-input--touch {
    --_h: var(--inp-h-touch);
    --_px: var(--inp-px-lg);
  }

  .c-tag-input__tags {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    gap: var(--select-token-gap);
    align-items: center;
    align-self: stretch;
    min-width: 0;
    padding: var(--select-token-gap) 0;
  }

  /* As tall as a token, so the box keeps the input's height in every theme. */
  .c-tag-input__input {
    flex: 1 0 auto;
    max-width: 100%;
    height: var(--select-token-h);
    min-width: 0;
    margin: 0;
    padding: 0;
    font: inherit;
    color: inherit;
    cursor: inherit;
    background: transparent;
    border: none;
    outline: none;
  }

  /* The text typed after the tags stands a little apart from them. */
  .c-token + .c-tag-input__input {
    margin-left: calc(var(--select-token-text-gap) - var(--select-token-gap));
  }

  /* Read-only, or full at `max`: nothing can be typed, so no text caret
     blinks in the field, though it keeps the focus for the arrow keys. */
  .c-tag-input__input[readonly] {
    cursor: default;
    caret-color: transparent;
  }

  /* Disabled: the field takes neither a click nor a caret. */
  .c-tag-input--disabled .c-tag-input__input {
    pointer-events: none;
    caret-color: transparent;
  }

  .c-tag-input__input::placeholder {
    color: var(--inp-placeholder-fg);
    opacity: 1;
  }

  /* The select's clear: one 20 px slot at the end. */
  .c-tag-input__clear {
    display: flex;
    flex: none;
    align-items: center;
    align-self: stretch;
    justify-content: center;
    min-width: var(--inp-affix-min);
    padding: 0;
    margin-right: calc(var(--inp-affix-inset) - var(--_px));
    color: var(--inp-affix-fg);
    cursor: pointer;
    background: none;
    border: none;
    border-radius: var(--radius-sm);
    transition:
      color 120ms,
      transform 120ms;
  }

  .c-tag-input--touch .c-tag-input__clear {
    min-width: var(--inp-affix-min-touch);
  }

  .c-tag-input__clear:hover {
    color: var(--inp-affix-fg-hover);
  }

  .c-tag-input__clear:active {
    transform: scale(0.88);
  }

  .c-tag-input__clear:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }
</style>
