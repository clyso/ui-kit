<script setup lang="ts">
  import { computed, ref, useId } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useFieldControl } from '../../composables/useField';
  import {
    RADIO_GROUP_KEY,
    provideChoiceGroup,
  } from '../../composables/useChoiceGroup';
  import type { ChoiceValue } from '../../types/choice';
  import { useFormState } from '../../composables/useFormState';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * Places the radios side by side and wraps them onto the next line when
     * they do not fit. By default they stand one under another.
     */
    row?: boolean;

    /** Turns off every radio in the group. */
    disabled?: boolean;

    /**
     * The radios look normal and can take focus, but the user cannot change
     * the choice.
     */
    readonly?: boolean;

    /**
     * Marks the group as wrong: every radio turns red, and screen readers
     * hear that the value is invalid (`aria-invalid`). Use it for a group
     * outside a `CField`; inside a field, the field's `error` does this.
     */
    invalid?: boolean;

    /**
     * The name that screen readers announce for a group with no field label
     * above it. Inside a `CField`, the field's label names the group.
     */
    ariaLabel?: string;

    /**
     * The `name` attribute that all the radio inputs share. When it is left
     * out, the group makes up a unique one.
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

  /** The `value` of the chosen radio, or `null` while no radio is chosen. */
  const model = defineModel<ChoiceValue | null>({ default: null });

  defineSlots<{
    /** The options, one `CRadio` for each. */
    default?: () => unknown;
  }>();

  const field = useFieldControl({ group: true });
  const ownName = useId();
  const isInvalid = computed(() => props.invalid || field.fieldInvalid.value);
  const revision = ref(0);

  // The radios are native and share a name, so the browser makes the group
  // one Tab stop and the arrow keys move the choice.
  provideChoiceGroup(RADIO_GROUP_KEY, {
    name: computed(() => props.name ?? ownName),
    isChecked: (value) => model.value === value,
    toggle: (value, checked) => {
      if (checked) {
        model.value = value;
        revision.value += 1;
      }
    },
    disabled: computed(() => isDisabled.value),
    readonly: computed(() => isReadonly.value),
    invalid: isInvalid,
    revision,
  });
</script>

<template>
  <div
    class="c-choice-group"
    :class="{ 'c-choice-group--row': row }"
    role="radiogroup"
    :aria-readonly="isReadonly || undefined"
    :aria-labelledby="field.fieldLabelId.value"
    :aria-label="field.fieldLabelled.value ? undefined : ariaLabel"
    :aria-describedby="field.fieldDescribedBy.value"
    :aria-invalid="isInvalid || undefined"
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
