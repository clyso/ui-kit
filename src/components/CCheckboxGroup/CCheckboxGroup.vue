<script setup lang="ts">
  import { computed, useId } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useFieldControl } from '../../composables/useField';
  import {
    CHECKBOX_GROUP_KEY,
    provideChoiceGroup,
  } from '../../composables/useChoiceGroup';
  import type { ChoiceValue } from '../../types/choice';
  import { useFormState } from '../../composables/useFormState';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * Places the boxes side by side and wraps them onto the next line when
     * they do not fit. By default they stand one under another.
     */
    row?: boolean;

    /** Turns off every box in the group. */
    disabled?: boolean;

    /**
     * The boxes look normal and can take focus, but the user cannot tick or
     * untick any of them.
     */
    readonly?: boolean;

    /**
     * Marks the group as wrong: every box turns red, and screen readers hear
     * that each one is invalid (`aria-invalid`). Use it for a group outside
     * a `CField`; inside a field, the field's `error` does this.
     */
    invalid?: boolean;

    /**
     * The name that screen readers announce for a group with no field label
     * above it. Inside a `CField`, the field's label names the group.
     */
    ariaLabel?: string;

    /**
     * The `name` attribute that all the checkbox inputs share. When it is
     * left out, the group makes up a unique one.
     */
    name?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    row: false,
    disabled: false,
    readonly: false,
    invalid: false,
    ariaLabel: undefined,
    name: undefined,
  });

  // The form's disabled and read-only states reach the control here.
  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));

  /** The list of the `value`s of the ticked boxes. */
  const model = defineModel<ChoiceValue[]>({ default: () => [] });

  defineSlots<{
    /** The options, one `CCheckbox` with a `value` for each. */
    default?: () => unknown;
  }>();

  const field = useFieldControl({ group: true });
  const ownName = useId();
  const isInvalid = computed(() => props.invalid || field.fieldInvalid.value);

  provideChoiceGroup(CHECKBOX_GROUP_KEY, {
    name: computed(() => props.name ?? ownName),
    isChecked: (value) => (model.value ?? []).includes(value),
    toggle: (value, checked) => {
      const others = (model.value ?? []).filter((each) => each !== value);

      model.value = checked ? [...others, value] : others;
    },
    disabled: computed(() => isDisabled.value),
    readonly: computed(() => isReadonly.value),
    invalid: isInvalid,
  });
</script>

<template>
  <div
    class="c-choice-group"
    :class="{ 'c-choice-group--row': row }"
    role="group"
    :aria-labelledby="field.fieldLabelId.value"
    :aria-label="field.fieldLabelled.value ? undefined : ariaLabel"
    :aria-describedby="field.fieldDescribedBy.value"
    :aria-required="field.fieldRequired.value || undefined"
  >
    <slot></slot>
  </div>
</template>

<style scoped>
  .c-choice-group {
    display: flex;
    flex-direction: column;
    gap: var(--d-field-gap);
    align-items: flex-start;
  }

  /* Side by side, choices are siblings, not parts of one field: they keep
     a wider gap. */
  .c-choice-group--row {
    flex-flow: row wrap;
    gap: var(--d-field-gap) var(--choice-row-gap);
  }
</style>
