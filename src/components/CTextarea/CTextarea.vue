<script setup lang="ts">
  import { computed } from 'vue';
  import { useFieldControl } from '../../composables/useField';

  interface Props {
    placeholder?: string;

    disabled?: boolean;

    readonly?: boolean;

    /**
     * Visible rows before scrolling. Below that the box uses its minimum
     * height, which is set on the density scale rather than by row count.
     */
    rows?: number;

    /**
     * Whether the user may drag the box taller. Vertical only — horizontal
     * resizing breaks the layout it sits in.
     */
    resizable?: boolean;

    /**
     * Marks the textarea invalid on its own, for use outside a `CField`.
     */
    invalid?: boolean;

    /**
     * Accessible name for a textarea used without a `CField`.
     */
    label?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    placeholder: undefined,
    disabled: false,
    readonly: false,
    rows: 3,
    resizable: true,
    invalid: false,
    label: undefined,
  });

  const model = defineModel<string>({ default: '' });

  const { fieldId, fieldInvalid, fieldDescribedBy, fieldRequired } =
    useFieldControl();

  const isInvalid = computed(() => props.invalid || fieldInvalid.value);

  if (import.meta.env.DEV) {
    if (!props.label && !fieldId.value) {
      // eslint-disable-next-line no-console
      console.warn(
        '[CTextarea] used outside CField and without a label: the control has no accessible name.',
      );
    }
  }
</script>

<template>
  <textarea
    v-model="model"
    class="c-textarea"
    :class="{
      'c-textarea--invalid': isInvalid,
      'c-textarea--fixed': !resizable,
    }"
    :id="fieldId"
    :rows="rows"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :aria-label="label"
    :aria-invalid="isInvalid || undefined"
    :aria-describedby="fieldDescribedBy"
    :aria-required="fieldRequired || undefined"
  ></textarea>
</template>

<style scoped>
  .c-textarea {
    width: 100%;
    min-height: 80px;
    padding: var(--d-input-py) var(--d-input-px);
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    line-height: 1.5;
    color: var(--inp-fg);
    resize: vertical;
    background: var(--inp-bg);
    background-clip: padding-box;
    border: var(--bw-hair) solid var(--inp-border);
    border-radius: var(--radius-sm);
    outline: none;
    transition:
      border-color var(--dur-base) var(--ease-precise),
      background-color var(--dur-base) var(--ease-precise);
  }

  .c-textarea--fixed {
    resize: none;
  }

  .c-textarea::placeholder {
    color: var(--inp-placeholder-fg);
  }

  .c-textarea:hover:not(:disabled, [readonly]) {
    border-color: var(--inp-border-hover);
  }

  .c-textarea:focus-visible {
    background: var(--inp-bg-focus);
    border-color: var(--inp-border-focus);
    box-shadow: var(--focus-ring);
  }

  .c-textarea--invalid,
  .c-textarea--invalid:hover {
    border-color: var(--inp-border-error);
  }

  .c-textarea:disabled {
    color: var(--inp-fg-disabled);
    cursor: not-allowed;
    background: var(--inp-bg-disabled);
  }
</style>
