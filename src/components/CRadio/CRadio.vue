<script setup lang="ts">
  import { computed, ref, useSlots, watch, type StyleValue } from 'vue';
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

  interface Props {
    /** What the group's `v-model` becomes when this radio is chosen. */
    value: ChoiceValue;

    /** Dimmed and not choosable; the group skips it with the arrow keys. */
    disabled?: boolean;

    /** Accessible name for a radio with no text beside it. */
    label?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    label: undefined,
  });

  // The form's disabled and read-only states reach the control here.
  const { isDisabled: ownDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
  }));

  // Read-only (in a read-only form): the click that would change it is
  // refused, so the browser keeps the old state; it stays focusable.
  function refuseInReadonly(event: Event): void {
    if (isReadonly.value) {
      event.preventDefault();
    }
  }

  defineSlots<{
    /** The text beside the circle. Clicking it chooses the radio too. */
    default?: () => unknown;
  }>();

  const slots = useSlots();
  // Slots are not reactive, so this is read on every render.
  const hasText = (): boolean => hasContent(slots.default?.());
  const group = useChoiceGroup(RADIO_GROUP_KEY);

  const checked = computed(() => !!group?.isChecked(props.value));
  const isDisabled = computed(
    () => ownDisabled.value || !!group?.disabled.value,
  );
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

  function inputAttrs(attrs: Record<string, unknown>): Record<string, unknown> {
    const { class: _class, style: _style, ...rest } = attrs;

    return rest;
  }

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
      v-bind="inputAttrs($attrs)"
      ref="input"
      class="c-radio__input"
      type="radio"
      :name="group?.name.value"
      :value="value"
      :checked="checked"
      :disabled="isDisabled"
      :aria-label="
        (hasText() ? undefined : label) ??
        ($attrs['aria-label'] as string | undefined)
      "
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
      <slot></slot>
    </span>
  </label>
</template>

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

  /* Hidden but focusable: the group is one Tab stop, the arrows move the
     choice, and focus is drawn on the circle. */
  .c-radio__input {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: 0;
    opacity: 0;
    pointer-events: none;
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
</style>
