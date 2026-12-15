<script setup lang="ts">
  import { computed, nextTick, useSlots, type StyleValue } from 'vue';
  import { controlAttrs, type InputAttributes } from '../../helpers/attrs';
  import { hasContent } from '../../helpers/slots';
  import { joinIds, useFieldControl } from '../../composables/useField';
  import {
    CHECKBOX_GROUP_KEY,
    useChoiceGroup,
  } from '../../composables/useChoiceGroup';
  import type { ChoiceValue } from '../../types/choice';
  import { useFormState } from '../../composables/useFormState';

  // Attributes go to the <input>: `name`, `data-testid`, `title`. A class
  // and a style go to the label, which is what a layout places.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`InputHTMLAttributes`) go to the `<input>`, `class` and
  // `style` to the `<label>` around it.
  interface Props extends /* @vue-ignore */ Omit<
    InputAttributes,
    'value' | 'indeterminate' | 'disabled' | 'readonly'
  > {
    /**
     * The value that this box adds to the group's `v-model` list when it is
     * ticked. Use it only inside a `CCheckboxGroup`.
     */
    value?: ChoiceValue;

    /**
     * Shows the box as partly ticked, filled with a dash. Use it for a
     * "select all" box when only some of the items in its list are ticked.
     * Clicking the box changes `v-model` as usual, but the dash stays until
     * you set this prop back to `false`.
     */
    indeterminate?: boolean;

    /**
     * Turns the box off: it looks dimmed and cannot be ticked or unticked.
     * It still shows whether it is ticked.
     */
    disabled?: boolean;

    /**
     * The box looks normal and can take focus, but the user cannot tick or
     * untick it.
     */
    readonly?: boolean;

    /**
     * Marks the box as wrong: it turns red, and screen readers hear that the
     * value is invalid (`aria-invalid`). Use it for a checkbox outside a
     * `CField`; inside a field, the field's `error` does this.
     */
    invalid?: boolean;

    /**
     * The text beside the box, such as "Keep previous versions". For text
     * with markup, use the default slot instead.
     */
    label?: string;

    /**
     * The name that screen readers announce for a box with no text beside
     * it, such as the checkbox of a table row.
     */
    ariaLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    value: undefined,
    indeterminate: false,
    disabled: false,
    readonly: false,
    invalid: false,
    label: undefined,
    ariaLabel: undefined,
  });

  // The form's disabled and read-only states reach the control here.
  const { isDisabled: ownDisabled, isReadonly: ownReadonly } = useFormState(
    () => ({ disabled: props.disabled, readonly: props.readonly }),
  );

  /**
   * Whether the box is ticked, for a box outside a group. Inside a
   * `CCheckboxGroup`, the group's `v-model` holds the ticked values instead.
   */
  const model = defineModel<boolean>({ default: false });

  defineSlots<{
    /** The text beside the box. Clicking the text also ticks the box. */
    default?: () => unknown;
  }>();

  const slots = useSlots();
  // Slots are not reactive, so this is read on every render.
  const hasText = (): boolean => !!props.label || hasContent(slots.default?.());
  const group = useChoiceGroup(CHECKBOX_GROUP_KEY);
  // A box in a group is one of several: the field's id would repeat, so
  // only a lone box takes it.
  const field = useFieldControl({ claimId: !group });

  const checked = computed(() =>
    group && props.value !== undefined
      ? group.isChecked(props.value)
      : model.value,
  );
  const isDisabled = computed(
    () => ownDisabled.value || !!group?.disabled.value,
  );
  const isReadonly = computed(
    () => ownReadonly.value || !!group?.readonly.value,
  );

  // Read-only (its own `readonly`, its group's or its form's): the click
  // that would change it is refused, so the browser keeps the old state; it
  // stays focusable.
  function refuseInReadonly(event: Event): void {
    if (isReadonly.value) {
      event.preventDefault();
    }
  }
  const isInvalid = computed(
    () => props.invalid || !!group?.invalid.value || field.fieldInvalid.value,
  );

  // A parent that does not take the new value leaves the model as it was,
  // and Vue does not touch an input whose binding did not change.
  function onChange(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (group && props.value !== undefined) {
      group.toggle(props.value, input.checked);
    } else {
      model.value = input.checked;
    }

    // A click also clears the native dash: put both back as the props say.
    void nextTick(() => {
      input.checked = checked.value;
      input.indeterminate = props.indeterminate;
    });
  }
</script>

<template>
  <label
    class="c-checkbox"
    :style="$attrs.style as StyleValue"
    :class="[
      $attrs.class,
      {
        'c-checkbox--checked': checked,
        'c-checkbox--indeterminate': indeterminate,
        'c-checkbox--disabled': isDisabled,
        'c-checkbox--invalid': isInvalid,
      },
    ]"
  >
    <input
      v-bind="controlAttrs($attrs)"
      :id="
        (group ? undefined : field.fieldId.value) ??
        ($attrs.id as string | undefined)
      "
      class="c-checkbox__input"
      type="checkbox"
      :name="group?.name.value"
      :value="value"
      :checked="checked"
      :indeterminate="indeterminate"
      :disabled="isDisabled"
      :required="
        (!group && field.fieldRequired.value) ||
        ($attrs.required as boolean | undefined)
      "
      :aria-invalid="isInvalid || undefined"
      :aria-describedby="
        joinIds(
          group ? undefined : field.fieldDescribedBy.value,
          $attrs['aria-describedby'],
        )
      "
      :aria-label="hasText() ? undefined : ariaLabel"
      :aria-readonly="isReadonly || undefined"
      @click="refuseInReadonly"
      @change="onChange"
    />

    <span
      class="c-checkbox__box"
      aria-hidden="true"
    >
      <svg
        v-if="indeterminate"
        viewBox="0 0 12 12"
      >
        <path d="M3 6h6" />
      </svg>
      <svg
        v-else
        viewBox="0 0 12 12"
      >
        <path d="M2 6.5l2.5 2.5L10 3" />
      </svg>
    </span>

    <span
      v-if="hasText()"
      class="c-checkbox__label"
    >
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<style src="../CCheckbox/hidden-input.css"></style>

<style scoped>
  .c-checkbox {
    --_border: var(--choice-border);
    --_bg: var(--choice-bg);
    --_mark: transparent;

    position: relative;
    display: inline-flex;
    gap: var(--choice-gap);
    align-items: center;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: var(--choice-fg);
    cursor: pointer;
  }

  .c-checkbox__box {
    display: grid;
    flex: none;
    place-items: center;
    box-sizing: border-box;
    width: var(--choice-size);
    height: var(--choice-size);
    background: var(--_bg);
    border: var(--choice-border-width) solid var(--_border);
    border-radius: var(--choice-radius);
    transition:
      background-color var(--dur-base) var(--ease-precise),
      border-color var(--dur-base) var(--ease-precise),
      box-shadow var(--dur-base) var(--ease-precise);
  }

  .c-checkbox__box svg {
    width: var(--choice-mark-size);
    height: var(--choice-mark-size);
    fill: none;
    stroke: var(--_mark);
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* Hover speaks to an empty box only; a ticked one keeps its fill. */
  .c-checkbox:not(.c-checkbox--checked, .c-checkbox--indeterminate):hover
    .c-checkbox__box {
    --_border: var(--choice-border-hover);

    box-shadow: var(--choice-hover-ring);
  }

  .c-checkbox--checked .c-checkbox__box,
  .c-checkbox--indeterminate .c-checkbox__box {
    --_border: var(--choice-on-border);
    --_bg: var(--choice-on-bg);
    --_mark: var(--choice-mark);
  }

  /* Wins over the hover ring of an empty box. */
  .c-checkbox .c-checkbox__input:focus-visible + .c-checkbox__box {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  /* Error, as for every control: the box goes red, a ticked one red
     through. */
  .c-checkbox--invalid .c-checkbox__box {
    --_border: var(--choice-error);

    border-style: var(--choice-error-border-style);
    border-width: var(--choice-error-border-width);
  }

  .c-checkbox--invalid.c-checkbox--checked .c-checkbox__box,
  .c-checkbox--invalid.c-checkbox--indeterminate .c-checkbox__box {
    --_bg: var(--choice-error);
    --_mark: var(--choice-error-mark);

    outline: var(--choice-error-on-outline);
    outline-offset: var(--choice-error-on-outline-offset);
  }

  /* Disabled stays legible: a ticked box that cannot change still reads as
     ticked, muted rather than emptied. */
  .c-checkbox--disabled {
    color: var(--choice-disabled-fg);
    cursor: not-allowed;
  }

  .c-checkbox--disabled .c-checkbox__box,
  .c-checkbox--disabled:hover .c-checkbox__box {
    --_border: var(--choice-disabled-fg);
    --_bg: transparent;

    border-style: var(--choice-disabled-border-style);
    box-shadow: none;
  }

  .c-checkbox--disabled.c-checkbox--checked .c-checkbox__box,
  .c-checkbox--disabled.c-checkbox--indeterminate .c-checkbox__box {
    --_bg: var(--choice-disabled-on-bg);
    --_mark: var(--choice-disabled-mark);
  }

  /* Forced colours drop the fill and the tick's colour: a ticked or mixed
     box in the system's highlight with its mark in the highlight's text, a
     disabled one grey; an empty box shows no mark. */
  @media (forced-colors: active) {
    .c-checkbox--checked .c-checkbox__box,
    .c-checkbox--indeterminate .c-checkbox__box {
      background: Highlight;
      border-color: Highlight;
    }

    .c-checkbox__box svg {
      stroke: HighlightText;
    }

    .c-checkbox:not(.c-checkbox--checked, .c-checkbox--indeterminate)
      .c-checkbox__box
      svg {
      visibility: hidden;
    }

    .c-checkbox--disabled.c-checkbox--checked .c-checkbox__box,
    .c-checkbox--disabled.c-checkbox--indeterminate .c-checkbox__box {
      background: GrayText;
      border-color: GrayText;
    }
  }
</style>
