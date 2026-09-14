<script setup lang="ts">
  import { computed, useId } from 'vue';
  import { provideField } from '../../composables/useField';

  interface Props {
    /**
     * Visible label. Omit it only when the control is labelled some other way,
     * and then say how — a field with no label is a bug, not a style.
     */
    label?: string;

    /**
     * Marks the field required: an asterisk next to the label, and
     * `aria-required` on the control.
     */
    required?: boolean;

    /**
     * Helper text under the control. Replaced by `error` when there is one, so
     * the two never compete for the same space.
     */
    hint?: string;

    /**
     * Error message. Its presence is what puts the field in an error state:
     * the control gets an error border and `aria-invalid`, and this text is
     * announced through `aria-describedby`.
     */
    error?: string;

    /**
     * Id for the control. Generated when omitted, which is the normal case.
     */
    id?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    label: undefined,
    required: false,
    hint: undefined,
    error: undefined,
    id: undefined,
  });

  const generatedId = useId();

  const controlId = computed(() => props.id ?? generatedId);
  const isInvalid = computed(() => Boolean(props.error));
  const isRequired = computed(() => props.required);
  const messageId = computed(() => `${controlId.value}-message`);

  // Only point at the message element when there is a message to read.
  const describedBy = computed(() =>
    props.error || props.hint ? messageId.value : undefined,
  );

  provideField({ controlId, isInvalid, describedBy, isRequired });
</script>

<template>
  <div class="c-field">
    <label
      v-if="label || $slots.label"
      class="c-field__label"
      :for="controlId"
    >
      <slot name="label">{{ label }}</slot>

      <span
        v-if="required"
        class="c-field__required"
        aria-hidden="true"
        >*</span
      >
    </label>

    <slot></slot>

    <p
      v-if="error || hint || $slots.hint"
      :id="messageId"
      class="c-field__message"
      :class="{ 'c-field__message--error': isInvalid }"
    >
      <slot name="hint">{{ error || hint }}</slot>
    </p>
  </div>
</template>

<style scoped>
  .c-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 220px;
  }

  .c-field__label {
    font-size: var(--fs-xs);
    font-weight: 500;
    line-height: 1.3;
    color: var(--fld-label-fg);
  }

  .c-field__required {
    margin-left: 2px;
    color: var(--fld-required-fg);
  }

  .c-field__message {
    margin: 0;
    font-size: var(--fs-2xs);
    line-height: 1.45;
    color: var(--fld-hint-fg);
  }

  .c-field__message--error {
    color: var(--fld-error-fg);
  }
</style>
