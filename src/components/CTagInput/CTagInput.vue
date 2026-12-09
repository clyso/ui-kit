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
        /** Shown in the empty field: what a tag is, such as "Add a tag…". */
        placeholder?: string;

        /**
         * Checks the typed text as Enter is pressed: a message refuses it and
         * goes to `v-model:error`, nothing (or `true`) lets it in. Once a
         * message is shown, it is checked again as the text changes, so the
         * message goes as soon as the text is right.
         */
        validate?: (tag: string, tags: string[]) => string | true | undefined;

        /** The message for a tag that is already in the list. */
        duplicateMessage?: (tag: string) => string;

        /** The most tags: at that many, the field takes no more typing. */
        max?: number;

        /** A button at the end that removes every tag. */
        clearable?: boolean;

        /**
         * `md` follows the density. `sm` (30) for a filter in a toolbar,
         * `lg` (44) for a prominent field, `touch` (44) where a finger is
         * the input.
         */
        size?: 'sm' | 'md' | 'lg' | 'touch';

        /** Dimmed, not focusable; the tags stay readable. */
        disabled?: boolean;

        /**
         * Shown and focusable, but no tag can be added or taken out: tags the
         * user may read and copy but not edit.
         */
        readonly?: boolean;

        /**
         * A red frame and `aria-invalid`, for a tag input outside a `CField`.
         * Inside one, the field's `error` does this.
         */
        invalid?: boolean;

        /**
         * Accessible name for a tag input with no visible label. Inside a
         * `CField`, its label names it.
         */
        ariaLabel?: string;

        /** Accessible name of a tag's remove button, before the tag. */
        removeLabel?: string;

        /** What a screen reader hears when a tag is taken out, before it: "Removed staging". */
        removedLabel?: string;

        /** Accessible name of the clear button. */
        clearLabel?: string;
      }
    >(),
    {
      placeholder: undefined,
      validate: undefined,
      duplicateMessage: (tag: string) => `“${tag}” is already in the list.`,
      max: undefined,
      clearable: false,
      size: 'md',
      disabled: false,
      readonly: false,
      invalid: false,
      ariaLabel: undefined,
      removeLabel: 'Remove',
      removedLabel: 'Removed',
      clearLabel: 'Clear',
    },
  );

  // The form's disabled and read-only states reach the control here.
  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));
  // Read-only (in a read-only form): the tags show and the field takes the
  // focus, but nothing is added or taken out.
  const isLocked = computed(() => isDisabled.value || isReadonly.value);

  /** The tags, in the order they were added. */
  const model = defineModel<string[]>({ default: () => [] });

  /**
   * Why the typed text was not let in, or `''`. Bind it to the `CField`'s
   * `error`, so the message stands where every other control's does.
   */
  const error = defineModel<string>('error', { default: '' });

  const emit = defineEmits<{
    /** A tag went in with Enter. */
    add: [tag: string];
    /** A tag was taken out, by its × or the keyboard; the clear button sends `clear`. */
    remove: [tag: string];
    /** The clear button removed every tag. */
    clear: [];
  }>();

  defineSlots<{
    /** A tag's text in place of the plain one: a key in bold, an icon. */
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
      return props.duplicateMessage(tag);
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
    announce(`${props.removedLabel} ${tag}`);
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
    /** Puts the focus in the tag input. */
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
        :remove-label="`${removeLabel} ${tag}`"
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
      :aria-label="clearLabel"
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
