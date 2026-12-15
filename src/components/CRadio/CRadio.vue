<script setup lang="ts">
  import { computed, ref, useSlots, watch, type StyleValue } from 'vue';
  import { controlAttrs, type InputAttributes } from '../../helpers/attrs';
  import { hasContent } from '../../helpers/slots';
  import {
    RADIO_GROUP_KEY,
    useChoiceGroup,
  } from '../../composables/useChoiceGroup';
  import type { ChoiceValue } from '../../types/choice';
  import { useFormState } from '../../composables/useFormState';

  // Attributes go to the <input>: `data-testid`, `title`. A class and a
  // style go to the label, which is what a layout places.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`InputHTMLAttributes`) go to the `<input>`, `class` and
  // `style` to the `<label>` around it.
  interface Props extends /* @vue-ignore */ Omit<
    InputAttributes,
    'value' | 'disabled' | 'readonly'
  > {
    /**
     * The value that the group's `v-model` receives when the user chooses this
     * radio.
     */
    value: ChoiceValue;

    /**
     * Turns the radio off: it looks dimmed, cannot be chosen, and the arrow
     * keys skip it.
     */
    disabled?: boolean;

    /**
     * The radio looks normal and can take focus, but the user cannot choose it.
     */
    readonly?: boolean;

    /**
     * The text beside the circle. For text with markup, use the default slot
     * instead.
     */
    label?: string;

    /**
     * The name that screen readers announce for a radio with no text beside
     * it.
     */
    ariaLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    readonly: false,
    label: undefined,
    ariaLabel: undefined,
  });

  // The form's disabled and read-only states reach the control here.
  const { isDisabled: ownDisabled, isReadonly: ownReadonly } = useFormState(
    () => ({ disabled: props.disabled, readonly: props.readonly }),
  );

  defineSlots<{
    /** The text beside the circle. Clicking the text also chooses the radio. */
    default?: () => unknown;
  }>();

  const slots = useSlots();
  // Slots are not reactive, so this is read on every render.
  const hasText = (): boolean => !!props.label || hasContent(slots.default?.());
  const group = useChoiceGroup(RADIO_GROUP_KEY);

  const checked = computed(() => !!group?.isChecked(props.value));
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
  const isInvalid = computed(() => !!group?.invalid.value);

  const input = ref<HTMLInputElement | null>(null);

  // The browser has already moved the check between the radios; a parent
  // that refuses the new value leaves every binding as it was, so Vue would
  // not put it back.
  watch(
    () => group?.revision?.value,
    () => {
      if (input.value) {
        input.value.checked = checked.value;
      }
    },
    { flush: 'post' },
  );

  function onChange(event: Event): void {
    group?.toggle(props.value, (event.target as HTMLInputElement).checked);
  }
</script>

<template>
  <label
    class="c-radio"
    :style="$attrs.style as StyleValue"
    :class="[
      $attrs.class,
      {
        'c-radio--checked': checked,
        'c-radio--disabled': isDisabled,
        'c-radio--invalid': isInvalid,
      },
    ]"
  >
    <input
      v-bind="controlAttrs($attrs)"
      ref="input"
      class="c-radio__input"
      type="radio"
      :name="group?.name.value"
      :value="value"
      :checked="checked"
      :disabled="isDisabled"
      :aria-label="hasText() ? undefined : ariaLabel"
      @click="refuseInReadonly"
      @change="onChange"
    />

    <span
      class="c-radio__box"
      aria-hidden="true"
    ></span>

    <span
      v-if="hasText()"
      class="c-radio__label"
    >
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<style src="../CCheckbox/hidden-input.css"></style>

<style scoped>
  .c-radio {
    --_border: var(--choice-border);
    --_bg: var(--choice-bg);
    --_dot: transparent;

    position: relative;
    display: inline-flex;
    gap: var(--choice-gap);
    align-items: center;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: var(--choice-fg);
    cursor: pointer;
  }

  .c-radio__box {
    display: grid;
    flex: none;
    place-items: center;
    box-sizing: border-box;
    width: var(--choice-size);
    height: var(--choice-size);
    background: var(--_bg);
    border: var(--choice-border-width) solid var(--_border);
    border-radius: 50%;
    transition:
      background-color var(--dur-base) var(--ease-precise),
      border-color var(--dur-base) var(--ease-precise),
      box-shadow var(--dur-base) var(--ease-precise);
  }

  .c-radio__box::after {
    width: var(--choice-dot-size);
    height: var(--choice-dot-size);
    content: '';
    background: var(--_dot);
    border-radius: 50%;
    transition: background-color var(--dur-base) var(--ease-precise);
  }

  /* Hover speaks to an empty circle only; the chosen one keeps its ring. */
  .c-radio:not(.c-radio--checked):hover .c-radio__box {
    --_border: var(--choice-border-hover);

    box-shadow: var(--choice-hover-ring);
  }

  .c-radio--checked .c-radio__box {
    --_border: var(--choice-on-border);
    --_bg: var(--radio-on-bg);
    --_dot: var(--radio-dot);
  }

  /* Wins over the hover ring of an empty circle. */
  .c-radio .c-radio__input:focus-visible + .c-radio__box {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  .c-radio--invalid .c-radio__box {
    --_border: var(--choice-error);

    border-style: var(--choice-error-border-style);
    border-width: var(--choice-error-border-width);
  }

  .c-radio--invalid.c-radio--checked .c-radio__box {
    --_bg: var(--radio-error-on-bg);
    --_dot: var(--radio-error-dot);
  }

  .c-radio--disabled {
    color: var(--choice-disabled-fg);
    cursor: not-allowed;
  }

  .c-radio--disabled .c-radio__box,
  .c-radio--disabled:hover .c-radio__box {
    --_border: var(--choice-disabled-fg);
    --_bg: transparent;

    border-style: var(--choice-disabled-border-style);
    box-shadow: none;
  }

  .c-radio--disabled.c-radio--checked .c-radio__box {
    --_bg: var(--choice-disabled-on-bg);
    --_dot: var(--radio-disabled-dot);
  }

  /* Forced colours drop the fills: the chosen circle's dot in the system's
     highlight, a disabled one greyed. */
  @media (forced-colors: active) {
    .c-radio--checked .c-radio__box {
      border-color: Highlight;
    }

    .c-radio--checked .c-radio__box::after {
      background: Highlight;
    }

    .c-radio--disabled.c-radio--checked .c-radio__box {
      border-color: GrayText;
    }

    .c-radio--disabled.c-radio--checked .c-radio__box::after {
      background: GrayText;
    }
  }
</style>
