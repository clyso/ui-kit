<script setup lang="ts">
  import { computed, useSlots } from 'vue';
  import { useFieldControl } from '../../composables/useField';

  interface Props {
    /**
     * Native input type. Restricted to the text-like ones: everything else has
     * a dedicated component, because a date or a checkbox is not a styled text
     * box.
     */
    type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';

    /**
     * Placeholder. Not a substitute for a label — it disappears on typing.
     */
    placeholder?: string;

    disabled?: boolean;

    readonly?: boolean;

    /**
     * Marks the input invalid on its own, for use outside a `CField`. Inside
     * one, the field's `error` prop already does this.
     */
    invalid?: boolean;

    /**
     * Accessible name for an input used without a `CField`.
     */
    label?: string;

    /**
     * Accessible name for the `suffix` slot. Passing it is what makes the
     * suffix interactive: it becomes a real `<button>` and emits
     * `suffix-click`.
     *
     * Without it the suffix is inert — correct for a unit (`GB`, `€`), wrong
     * for a reveal or clear action. There is deliberately no way to get a
     * clickable suffix without a name.
     */
    suffixLabel?: string;

    /**
     * Disables the suffix button. Ignored when the suffix is inert.
     */
    suffixDisabled?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    type: 'text',
    placeholder: undefined,
    disabled: false,
    readonly: false,
    invalid: false,
    label: undefined,
    suffixLabel: undefined,
    suffixDisabled: false,
  });

  const emit = defineEmits<{
    (e: 'suffix-click', event: MouseEvent): void;
  }>();

  // Attributes belong on the field, not on the wrapper that draws the border.
  defineOptions({ inheritAttrs: false });

  const model = defineModel<string>({ default: '' });

  const slots = useSlots();
  const { fieldId, fieldInvalid, fieldDescribedBy, fieldRequired } =
    useFieldControl();

  const isInvalid = computed(() => props.invalid || fieldInvalid.value);
  const isSuffixInteractive = computed(
    () => Boolean(slots.suffix) && Boolean(props.suffixLabel),
  );

  function onSuffixClick(event: MouseEvent): void {
    if (props.suffixDisabled) {
      return;
    }

    emit('suffix-click', event);
  }

  if (import.meta.env.DEV) {
    // Checked once at setup: a control with no label and no field around it has
    // no accessible name at all.
    if (!props.label && !fieldId.value) {
      // eslint-disable-next-line no-console
      console.warn(
        '[CInput] used outside CField and without a label: the input has no accessible name.',
      );
    }
  }
</script>

<template>
  <div
    class="c-input"
    :class="{
      'c-input--invalid': isInvalid,
      'c-input--disabled': disabled,
    }"
  >
    <!--
      The prefix never takes pointer events: a click anywhere in the box has to
      land in the field, not on a decoration beside it.
    -->
    <span
      v-if="$slots.prefix"
      class="c-input__affix c-input__affix--prefix"
      aria-hidden="true"
    >
      <slot name="prefix"></slot>
    </span>

    <input
      v-bind="$attrs"
      v-model="model"
      class="c-input__field"
      :id="fieldId"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :aria-label="label"
      :aria-invalid="isInvalid || undefined"
      :aria-describedby="fieldDescribedBy"
      :aria-required="fieldRequired || undefined"
    />

    <button
      v-if="isSuffixInteractive"
      type="button"
      class="c-input__affix c-input__affix--suffix c-input__affix--button"
      :aria-label="suffixLabel"
      :disabled="suffixDisabled || disabled"
      @click="onSuffixClick"
    >
      <slot name="suffix"></slot>
    </button>

    <span
      v-else-if="$slots.suffix"
      class="c-input__affix c-input__affix--suffix"
    >
      <slot name="suffix"></slot>
    </span>
  </div>
</template>

<style scoped>
  /*
   * The border, the background and the focus ring live on the wrapper, so an
   * affix simply sits inside the box. The spec describes absolutely-positioned
   * affixes with the control padding itself out of their way; the result looks
   * the same and this way there is no magic padding to keep in sync with the
   * affix width.
   */
  .c-input {
    display: flex;
    align-items: center;
    width: 100%;
    height: var(--d-input-h);
    color: var(--inp-fg);
    background: var(--inp-bg);
    background-clip: padding-box;
    border: var(--bw-hair) solid var(--inp-border);
    border-radius: var(--radius-sm);
    transition:
      border-color var(--dur-base) var(--ease-precise),
      background-color var(--dur-base) var(--ease-precise);
  }

  .c-input:hover:not(.c-input--disabled) {
    border-color: var(--inp-border-hover);
  }

  /* Keyboard focus only — :focus-within would also fire on a mouse click. */
  .c-input:has(.c-input__field:focus-visible) {
    background: var(--inp-bg-focus);
    border-color: var(--inp-border-focus);
    box-shadow: var(--focus-ring);
  }

  .c-input--invalid,
  .c-input--invalid:hover {
    border-color: var(--inp-border-error);
  }

  .c-input--disabled {
    background: var(--inp-bg-disabled);
  }

  .c-input__field {
    width: 100%;
    min-width: 0;
    height: 100%;
    padding: 0 var(--d-input-px);
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: inherit;
    background: none;
    border: none;
    outline: none;
  }

  .c-input__field::placeholder {
    color: var(--inp-placeholder-fg);
  }

  .c-input__field:disabled {
    color: var(--inp-fg-disabled);
    cursor: not-allowed;
  }

  /* An affix eats the field's padding on its side, so the text does not shift. */
  .c-input__affix + .c-input__field {
    padding-left: 0;
  }

  .c-input__field:has(+ .c-input__affix),
  .c-input__field:has(+ .c-input__affix--button) {
    padding-right: 0;
  }

  .c-input__affix {
    display: grid;
    flex-shrink: 0;
    place-items: center;
    width: var(--inp-affix-w);
    height: 100%;
    font-size: var(--d-text-base);
    color: var(--inp-affix-fg);
    background: none;
    border: none;
  }

  .c-input__affix > :deep(svg) {
    width: var(--ico-sm);
    height: var(--ico-sm);
    stroke-width: var(--bw-thin);
  }

  .c-input__affix--prefix {
    pointer-events: none;
  }

  .c-input__affix--button {
    cursor: pointer;
    transition: color var(--dur-base) var(--ease-precise);
  }

  .c-input__affix--button:hover:not(:disabled) {
    color: var(--inp-affix-fg-hover);
  }

  .c-input__affix--button:focus-visible {
    border-radius: var(--radius-sm);
    outline: none;
    box-shadow: var(--focus-ring);
  }

  .c-input__affix--button:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
</style>
