<script setup lang="ts">
  import { computed, nextTick, ref, type StyleValue } from 'vue';
  import { controlAttrs, type InputAttributes } from '../../helpers/attrs';
  import { joinIds, useFieldControl } from '../../composables/useField';
  import type { IconName } from '../../icons/registry';
  import CIcon from '../CIcon/CIcon.vue';
  import CSpinner from '../CSpinner/CSpinner.vue';
  import { useFormState } from '../../composables/useFormState';

  // Attributes go to the <input> itself, where they mean something:
  // `autocomplete`, `maxlength`, `name`, `inputmode`, `autofocus`. A class
  // and a style go to the box, which is what a layout places.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`InputHTMLAttributes`) go to the `<input>`, `class` and
  // `style` to the box around it.
  interface Props extends /* @vue-ignore */ Omit<
    InputAttributes,
    'type' | 'size' | 'placeholder' | 'readonly' | 'disabled'
  > {
    /**
     * `password` hides the value and adds a show/hide button. `search` draws
     * the magnifier, and tells a screen reader it is a search field and a
     * phone to put "Search" on its Enter key; add `clearable` for a search
     * that filters as you type. `email`, `url` and `tel` give a phone the
     * keyboard for them and the browser its own autofill. Numbers have their
     * own input.
     */
    type?: 'text' | 'password' | 'search' | 'email' | 'url' | 'tel';

    /**
     * `md` follows the density. `sm` (30) for a filter in a toolbar or a
     * field in a table row, `lg` (44) for a prominent single field,
     * `touch` (44 or more) where a finger is the input.
     */
    size?: 'sm' | 'md' | 'lg' | 'touch';

    /** An example value, not an instruction, and never instead of a label. */
    placeholder?: string;

    /** An icon at the start. A search field has the magnifier already. */
    icon?: IconName;

    /**
     * A button that empties the field, shown while it has a value. Its
     * place is kept while the field is empty, so the field keeps its width.
     */
    clearable?: boolean;

    /**
     * Work on the value is running (a check on blur): a spinner at the end,
     * in place of the clear button. It never blocks typing.
     */
    loading?: boolean;

    /** Shown, focusable and copyable, but not editable: a key, an id. */
    readonly?: boolean;

    /** Dimmed, not focusable and left out of a submitted form. */
    disabled?: boolean;

    /**
     * A red frame and `aria-invalid`, for a control outside a `CField`.
     * Inside one, the field's `error` does this.
     */
    invalid?: boolean;

    /**
     * Accessible name for a control with no visible label: a filter in a
     * toolbar. Inside a `CField`, its label names the control.
     */
    ariaLabel?: string;

    /** Accessible name of the clear button. */
    clearLabel?: string;

    /** Accessible name of the password's show button. */
    revealLabel?: string;

    /** Accessible name of the password's hide button. */
    hideLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    type: 'text',
    size: 'md',
    placeholder: undefined,
    icon: undefined,
    clearable: false,
    loading: false,
    readonly: false,
    disabled: false,
    invalid: false,
    ariaLabel: undefined,
    clearLabel: 'Clear',
    revealLabel: 'Show password',
    hideLabel: 'Hide password',
  });

  // The form's disabled and read-only states reach the control here.
  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));

  /** The text in the field. */
  const model = defineModel<string>({ default: '' });

  const emit = defineEmits<{
    /** The clear button emptied the field. */
    clear: [];
  }>();

  defineSlots<{
    /** At the start, inside the box: a short text such as `https://`. */
    prefix?: () => unknown;
    /**
     * At the end, inside the box, right after the value: a unit (`GB`) or a
     * kbd hint (`⌘K`). Inert text; it comes before the clear button.
     */
    suffix?: () => unknown;
    /**
     * Buttons of your own at the very end, after clear: a copy button, a
     * stepper. They touch the clear button, as the built-in ones do.
     */
    actions?: () => unknown;
  }>();

  const {
    fieldId,
    fieldInvalid,
    fieldDescribedBy,
    fieldRequired,
    fieldLabelled,
  } = useFieldControl();

  const input = ref<HTMLInputElement | null>(null);
  const revealed = ref(false);

  const isInvalid = computed(() => props.invalid || fieldInvalid.value);
  const isEditable = computed(() => !isDisabled.value && !isReadonly.value);
  // The spinner and the clear button share one place at the end, as the
  // select's chevron and clear do: one control there at a time. A
  // clearable field keeps the button's place while it has nothing to
  // clear, so it never changes width as a value comes and goes.
  const showsClear = computed(
    () =>
      props.clearable &&
      isEditable.value &&
      typeof model.value === 'string' &&
      model.value !== '' &&
      !props.loading,
  );
  const startIcon = computed(
    () => props.icon ?? (props.type === 'search' ? 'search' : undefined),
  );
  const nativeType = computed(() =>
    props.type === 'password' && revealed.value ? 'text' : props.type,
  );

  function boxStyle(attrs: Record<string, unknown>): StyleValue {
    return attrs.style as StyleValue;
  }

  function clear(): void {
    model.value = '';
    emit('clear');
    input.value?.focus();
  }

  // As native `v-model` does, the value goes out once a word is composed
  // (an IME), not with every keystroke that builds it. Meanwhile the field
  // is drawn with the word as it stands, so drawing it again (any prop of
  // the parent's changing) does not put the value before it back.
  const composing = ref(false);
  const composed = ref('');

  // An app that refuses or changes the value (digits only) gets the field
  // put back to its model: Vue does not touch an input whose binding did
  // not change.
  function onInput(event: Event): void {
    if (composing.value) {
      composed.value = (event.target as HTMLInputElement).value;

      return;
    }

    const element = event.target as HTMLInputElement;

    model.value = element.value;
    void nextTick(() => {
      const value = model.value ?? '';

      if (element.value !== String(value)) {
        element.value = String(value);
      }
    });
  }

  function onCompositionStart(event: CompositionEvent): void {
    composed.value = (event.target as HTMLInputElement).value;
    composing.value = true;
  }

  function onCompositionEnd(event: CompositionEvent): void {
    composing.value = false;
    onInput(event);
  }

  // A press on the box (its padding, an inert affix) puts the caret in the
  // input, as a native field would.
  function onBoxPointerDown(event: PointerEvent): void {
    const target = event.target as HTMLElement;

    if (target !== input.value && !target.closest('button')) {
      event.preventDefault();
      input.value?.focus();
    }
  }

  defineExpose({
    /** Puts the caret in the field. */
    focus: () => input.value?.focus(),
    /** Selects the whole value, to replace it by typing. */
    select: () => input.value?.select(),
  });
</script>

<template>
  <div
    class="c-input"
    :style="boxStyle($attrs)"
    :class="[
      $attrs.class,
      `c-input--${size}`,
      {
        'c-input--invalid': isInvalid,
        'c-input--disabled': isDisabled,
        'c-input--readonly': isReadonly,
      },
    ]"
    @pointerdown="onBoxPointerDown"
  >
    <span
      v-if="startIcon"
      class="c-input__affix c-input__affix--start"
      aria-hidden="true"
    >
      <CIcon :name="startIcon" />
    </span>

    <span
      v-if="$slots.prefix"
      class="c-input__affix c-input__affix--start c-input__affix--text"
    >
      <slot name="prefix"></slot>
    </span>

    <input
      v-bind="controlAttrs($attrs)"
      :id="fieldId ?? ($attrs.id as string | undefined)"
      ref="input"
      class="c-input__control"
      :type="nativeType"
      :value="composing ? composed : model"
      :placeholder="placeholder"
      :disabled="isDisabled"
      :readonly="isReadonly"
      :required="fieldRequired || ($attrs.required as boolean | undefined)"
      :aria-invalid="isInvalid || undefined"
      :aria-describedby="joinIds(fieldDescribedBy, $attrs['aria-describedby'])"
      :aria-label="fieldLabelled ? undefined : ariaLabel"
      @input="onInput"
      @compositionstart="onCompositionStart"
      @compositionend="onCompositionEnd"
    />

    <span
      v-if="$slots.suffix"
      class="c-input__affix c-input__affix--end c-input__affix--text"
    >
      <slot name="suffix"></slot>
    </span>

    <span
      v-if="loading"
      class="c-input__affix c-input__affix--end"
    >
      <CSpinner
        class="c-input__spinner"
        size="inherit"
      />
    </span>

    <!-- Kept in place while there is nothing to clear, unseen and out of
         reach, so the field does not widen when a value comes. -->
    <button
      v-if="clearable && !loading"
      type="button"
      class="c-input__affix c-input__affix--end c-input__button"
      :class="{ 'c-input__button--idle': !showsClear }"
      :tabindex="showsClear ? undefined : -1"
      :aria-hidden="!showsClear || undefined"
      :aria-label="clearLabel"
      @click="clear"
    >
      <CIcon name="x" />
    </button>

    <button
      v-if="type === 'password'"
      type="button"
      class="c-input__affix c-input__affix--end c-input__button"
      :aria-label="revealed ? hideLabel : revealLabel"
      :aria-pressed="revealed"
      :disabled="isDisabled"
      @click="revealed = !revealed"
    >
      <CIcon :name="revealed ? 'eye-off' : 'eye'" />
    </button>

    <span
      v-if="$slots.actions"
      class="c-input__affix c-input__affix--end c-input__actions"
    >
      <slot name="actions"></slot>
    </span>
  </div>
</template>

<style scoped>
  /* The box carries the chrome; the input inside is bare, so an affix is
     laid out by the row and needs no padding arithmetic. */
  .c-input {
    --_h: var(--d-input-h);
    --_px: var(--d-input-px);
    --icon-size: var(--inp-affix-icon);

    display: flex;
    box-sizing: border-box;
    gap: var(--inp-affix-inset);
    align-items: center;
    min-width: 0;
    height: var(--_h);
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

  .c-input:hover {
    background: var(--inp-bg-hover);
    border-color: var(--inp-border-hover);
  }

  .c-input:focus-within {
    background: var(--inp-bg-focus);
    border-color: var(--inp-border-focus);
    box-shadow: var(--ring-out);
  }

  .c-input--invalid,
  .c-input--invalid:hover,
  .c-input--invalid:focus-within {
    border-color: var(--inp-border-error);
    border-style: var(--inp-error-border-style);
    border-width: var(--inp-error-border-width);
  }

  .c-input--invalid:focus-within {
    box-shadow: var(--ring-out-error);
  }

  .c-input--readonly,
  .c-input--readonly:hover {
    background: var(--inp-bg);
    border-color: var(--inp-border);
  }

  /* Read-only takes no typing: an arrow, never a text caret that promises
     it does. The text can still be selected and copied. */
  .c-input--readonly,
  .c-input--readonly .c-input__control {
    cursor: default;
  }

  .c-input--disabled,
  .c-input--disabled:hover {
    color: var(--inp-fg-disabled);
    cursor: not-allowed;
    background: var(--inp-bg-disabled);
    border-color: var(--inp-border);
    border-style: var(--inp-disabled-border-style);
    box-shadow: none;
  }

  .c-input--sm {
    --_h: var(--inp-h-sm);
    --_px: var(--inp-px-sm);

    font-size: var(--inp-font-sm);
  }

  .c-input--lg {
    --_h: var(--inp-h-lg);
    --_px: var(--inp-px-lg);

    font-size: var(--inp-font-lg);
  }

  .c-input--touch {
    --_h: var(--inp-h-touch);
    --_px: var(--inp-px-lg);

    height: auto;
    min-height: var(--_h);
  }

  .c-input__control {
    flex: 1;
    align-self: stretch;
    min-width: 0;
    margin: 0;
    padding: 0;
    font: inherit;
    color: inherit;
    background: transparent;
    border: none;
    outline: none;
  }

  .c-input__control::placeholder {
    color: var(--inp-placeholder-fg);
    opacity: 1;
  }

  .c-input--disabled .c-input__control {
    cursor: not-allowed;
  }

  /* The search field's own clear and decoration: the kit draws its own. */
  .c-input__control::-webkit-search-cancel-button,
  .c-input__control::-webkit-search-decoration {
    appearance: none;
  }

  /* A slot is a full-height target with a floor on its width, its glyph
     centred and 6 px from the border. */
  .c-input__affix {
    display: flex;
    flex: none;
    gap: var(--space-1);
    align-items: center;
    align-self: stretch;
    justify-content: center;
    min-width: var(--inp-affix-min);
    font-family: var(--font-sans);
    font-size: var(--fs-tiny);
    color: var(--inp-affix-fg);
  }

  .c-input__affix--start {
    margin-left: calc(var(--inp-affix-inset) - var(--_px));
  }

  /* Glyphs side by side at the end (spinner or clear, then reveal) touch:
     each is already a 24 px target, so the inset between them would read as
     a gap. A text suffix (a unit) is not a target and keeps the inset. */
  .c-input__affix--end:not(.c-input__affix--text) + .c-input__affix--end {
    margin-left: calc(-1 * var(--inp-affix-inset));
  }

  .c-input__affix--end:last-child {
    margin-right: calc(var(--inp-affix-inset) - var(--_px));
  }

  .c-input__spinner {
    font-size: var(--inp-affix-icon);
  }

  .c-input__affix--text {
    min-width: 0;
    font-size: var(--d-text-meta);
  }

  /* A slot button changes its ink, not its box, and shrinks a little when
     pressed. */
  .c-input__button {
    padding: 0;
    cursor: pointer;
    background: none;
    border: none;
    border-radius: var(--radius-sm);
    transition:
      color 120ms,
      transform 120ms;
  }

  .c-input--touch .c-input__button {
    min-width: var(--inp-affix-min-touch);
  }

  .c-input__button:hover {
    color: var(--inp-affix-fg-hover);
  }

  .c-input__button:active {
    transform: scale(0.88);
  }

  .c-input__button:focus-visible {
    outline: none;
    box-shadow: var(--ring-out);
  }

  .c-input__button:disabled {
    color: var(--inp-fg-disabled);
    cursor: not-allowed;
    transform: none;
  }

  .c-input__button--idle {
    visibility: hidden;
  }

  @media (forced-colors: active) {
    .c-input:focus-within {
      outline: var(--focus-ring-width) solid Highlight;
    }
  }
</style>
