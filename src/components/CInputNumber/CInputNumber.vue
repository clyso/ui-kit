<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, watch } from 'vue';
  import type { InputAttributes } from '../../helpers/attrs';
  import CIcon from '../CIcon/CIcon.vue';
  import CInput from '../CInput/CInput.vue';
  import { useFormState } from '../../composables/useFormState';
  import { useLocale } from '../../i18n/useLocale';

  // Attributes go to the <input>, a class and a style to the box, as CInput
  // does.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`InputHTMLAttributes`) go to the `<input>` (a
  // `CInput`'s), `class` and `style` to the box around it.
  interface Props extends /* @vue-ignore */ Omit<
    InputAttributes,
    | 'min'
    | 'max'
    | 'step'
    | 'placeholder'
    | 'size'
    | 'readonly'
    | 'disabled'
    | 'type'
  > {
    /**
     * The smallest allowed value. The minus button turns off when it is
     * reached.
     */
    min?: number;

    /**
     * The largest allowed value. The plus button turns off when it is reached.
     */
    max?: number;

    /**
     * How much one press of a button or an arrow key changes the value. Page
     * Up and Page Down change it by ten steps.
     */
    step?: number;

    /**
     * The number of decimal places. The value is shown with exactly this many
     * places (`1.50`) and is rounded to them when the user leaves the field.
     * When it is left out, the places follow `step`, `min` and `max`.
     */
    precision?: number;

    /** Grey text shown while the field is empty, such as an example value. */
    placeholder?: string;

    /**
     * Adds a button that empties the field and sets the value to `null`. It
     * is shown while the field has a value. Its space is kept while the field
     * is empty, so the number does not jump.
     */
    clearable?: boolean;

    /**
     * The height of the input. `md` follows the density. Use `sm` (30 px) in
     * a toolbar or a table row, `lg` (44 px) for a prominent field, and
     * `touch` where the user taps with a finger.
     */
    size?: 'sm' | 'md' | 'lg' | 'touch';

    /** The value is shown and can be focused and copied, but not changed. */
    readonly?: boolean;

    /**
     * Turns the input off: it looks dimmed, cannot take focus, and its value
     * is not sent with the form.
     */
    disabled?: boolean;

    /**
     * Marks the value as wrong: the box gets a red frame, and screen readers
     * hear that the value is invalid (`aria-invalid`). Use it for an input
     * outside a `CField`; inside a field, the field's `error` does this.
     */
    invalid?: boolean;

    /**
     * The name that screen readers announce for an input with no visible
     * label. Inside a `CField`, the field's label names the input.
     */
    ariaLabel?: string;

    /**
     * The name that screen readers announce for the clear button. When it is
     * left out, the text comes from the current language ("Clear" in
     * English).
     */
    clearLabel?: string;

    /**
     * The name that screen readers announce for the minus button. When it is
     * left out, the text comes from the current language ("Decrease" in
     * English).
     */
    decreaseLabel?: string;

    /**
     * The name that screen readers announce for the plus button. When it is
     * left out, the text comes from the current language ("Increase" in
     * English).
     */
    increaseLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    min: undefined,
    max: undefined,
    step: 1,
    precision: undefined,
    placeholder: undefined,
    clearable: false,
    size: 'md',
    readonly: false,
    disabled: false,
    invalid: false,
    ariaLabel: undefined,
    clearLabel: undefined,
    decreaseLabel: undefined,
    increaseLabel: undefined,
  });

  const locale = useLocale();
  const decreaseName = computed(
    () => props.decreaseLabel ?? locale.value.inputNumber.decrease,
  );
  const increaseName = computed(
    () => props.increaseLabel ?? locale.value.inputNumber.increase,
  );

  // The form's disabled and read-only states reach the control here.
  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));

  /** The number in the input, or `null` while the field is empty. */
  const model = defineModel<number | null>({ default: null });

  const emit = defineEmits<{
    /** Emitted when the user empties the field with the clear button. */
    clear: [];
  }>();

  defineSlots<{
    /** Text after the number, inside the box, such as its unit (`MB`). */
    suffix?: () => unknown;
  }>();

  // A press held this long starts repeating, one step per interval: long
  // enough that a single click never repeats.
  const HOLD_DELAY = 800;
  const HOLD_INTERVAL = 100;

  const field = ref<InstanceType<typeof CInput> | null>(null);
  const text = ref(format(model.value));
  const focused = ref(false);

  const isEditable = computed(() => !isDisabled.value && !isReadonly.value);
  const stepSize = computed(() => Math.abs(props.step) || 1);

  // Counted from the exponent too: String(1e-7) is "1e-7", with no point.
  function decimals(value: number | undefined): number {
    if (value === undefined || !Number.isFinite(value)) {
      return 0;
    }

    const [mantissa = '', exponent = '0'] = String(value).split('e');
    const fraction = mantissa.split('.')[1]?.length ?? 0;

    return Math.min(100, Math.max(0, fraction - Number(exponent)));
  }

  // Rounded to the places of what went in, so 0.2 + 0.1 is 0.3 and not
  // 0.30000000000000004.
  function places(value: number): number {
    return (
      props.precision ??
      Math.max(
        decimals(stepSize.value),
        decimals(props.min),
        decimals(props.max),
        decimals(value),
      )
    );
  }

  function round(value: number, basis = value): number {
    return Number(value.toFixed(places(basis)));
  }

  function clamp(value: number): number {
    const floor = props.min ?? -Infinity;
    const ceiling = props.max ?? Infinity;

    return Math.min(Math.max(value, floor), ceiling);
  }

  function format(value: number | null): string {
    if (value === null) {
      return '';
    }

    // Never in exponent form ("1e+21"), which the field would refuse if typed.
    return props.precision === undefined
      ? value.toLocaleString('en', {
          useGrouping: false,
          maximumFractionDigits: 20,
        })
      : value.toFixed(props.precision);
  }

  /** `null` for an empty field, `undefined` for text that is no number. */
  function parse(raw: string): number | null | undefined {
    const trimmed = raw.trim();

    if (trimmed === '') {
      return null;
    }

    // Plain decimals only: `Number` would also take "0x10" and "1e3".
    if (!/^-?\d*([.,]\d*)?$/.test(trimmed)) {
      return undefined;
    }

    const value = Number(trimmed.replace(',', '.'));

    return Number.isFinite(value) ? value : undefined;
  }

  function inRange(value: number): boolean {
    return (
      (props.min === undefined || value >= props.min) &&
      (props.max === undefined || value <= props.max)
    );
  }

  function set(value: number | null): void {
    model.value = value;
    text.value = format(value);
  }

  // While typing, only a value that is already whole and allowed goes out:
  // "-", "1." or 7 on the way to 70 with a minimum of 10 wait for the next
  // keystroke, and are settled when the field is left.
  function onText(raw: string): void {
    text.value = raw;

    const value = parse(raw);

    if (value === null) {
      model.value = null;
    } else if (
      value !== undefined &&
      inRange(value) &&
      (props.precision === undefined || decimals(value) <= props.precision)
    ) {
      model.value = value;
    }
  }

  /**
   * Settles what was typed: clamped, rounded, or back to the last value.
   * Returns what it settled on: `model.value` still reads the parent's old
   * value until the parent renders again.
   */
  function commit(): number | null {
    const value = parse(text.value);
    const settled =
      value === undefined
        ? model.value
        : value === null
          ? null
          : round(clamp(value));

    set(settled);

    return settled;
  }

  // An empty field steps to the value nearest zero that is allowed.
  function start(): number {
    return round(clamp(0));
  }

  function stepBy(steps: number): void {
    const current = commit();

    set(
      current === null
        ? start()
        : round(clamp(current + steps * stepSize.value), current),
    );
  }

  const canDecrease = computed(
    () =>
      isEditable.value &&
      (model.value === null ||
        props.min === undefined ||
        model.value > props.min),
  );

  const canIncrease = computed(
    () =>
      isEditable.value &&
      (model.value === null ||
        props.max === undefined ||
        model.value < props.max),
  );

  watch(model, (value) => {
    if (!focused.value || parse(text.value) !== value) {
      text.value = format(value);
    }
  });

  function onKeydown(event: KeyboardEvent): void {
    if (!isEditable.value) {
      return;
    }

    const { min, max } = props;
    // Without a bound, Home and End move the caret, as in any field.
    const moves: Record<string, (() => void) | undefined> = {
      ArrowUp: () => stepBy(1),
      ArrowDown: () => stepBy(-1),
      PageUp: () => stepBy(10),
      PageDown: () => stepBy(-10),
      Home: min === undefined ? undefined : () => set(min),
      End: max === undefined ? undefined : () => set(max),
      Enter: () => commit(),
    };
    const move = moves[event.key];

    if (move) {
      if (event.key !== 'Enter') {
        event.preventDefault();
      }

      move();
    }
  }

  function onBlur(): void {
    focused.value = false;
    commit();
  }

  // CInput has emptied the text, and with it the value.
  function onClear(): void {
    emit('clear');
  }

  // A held button repeats. Pointer presses are handled on pointerdown, so
  // the caret stays in the field; a click without one (a screen reader's)
  // steps once.
  let holdTimer: number | undefined;
  let pressedByPointer = false;

  function stopHold(): void {
    window.clearTimeout(holdTimer);
    window.clearInterval(holdTimer);
    holdTimer = undefined;
  }

  // A press dragged off the button, or cut short, gets no click to clear the
  // flag. A release on the button does: the click comes right after it, and
  // a touch fires pointerleave between the two.
  function cancelPress(): void {
    stopHold();
    pressedByPointer = false;
  }

  function onPointerLeave(event: PointerEvent): void {
    if (event.buttons === 0) {
      stopHold();
    } else {
      cancelPress();
    }
  }

  function releasePress(): void {
    stopHold();
    window.setTimeout(() => {
      pressedByPointer = false;
    });
  }

  function press(direction: 1 | -1, event: PointerEvent): void {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    stopHold();
    pressedByPointer = true;
    stepBy(direction);
    holdTimer = window.setTimeout(() => {
      holdTimer = window.setInterval(() => {
        const able = direction > 0 ? canIncrease.value : canDecrease.value;

        if (able) {
          stepBy(direction);
        } else {
          cancelPress();
        }
      }, HOLD_INTERVAL);
    }, HOLD_DELAY);
  }

  function onButtonClick(direction: 1 | -1): void {
    if (pressedByPointer) {
      pressedByPointer = false;

      return;
    }

    stepBy(direction);
  }

  onBeforeUnmount(stopHold);

  // Whole numbers that cannot go below zero bring up the digits-only pad on
  // a phone; anything else needs the one with a point and a minus.
  const inputMode = computed(() => {
    const whole =
      props.precision === 0 ||
      (props.precision === undefined &&
        Number.isInteger(stepSize.value) &&
        decimals(props.min) === 0 &&
        decimals(props.max) === 0);

    return whole && props.min !== undefined && props.min >= 0
      ? 'numeric'
      : 'decimal';
  });

  defineExpose({
    /** Moves the focus into the input, with the text cursor in it. */
    focus: () => field.value?.focus(),
    /** Selects the whole value, so that typing replaces it. */
    select: () => field.value?.select(),
  });
</script>

<template>
  <CInput
    ref="field"
    autocomplete="off"
    v-bind="$attrs"
    class="c-input-number"
    :class="`c-input-number--${size}`"
    :model-value="text"
    :size="size"
    :placeholder="placeholder"
    :clearable="clearable"
    :readonly="isReadonly"
    :disabled="isDisabled"
    :invalid="invalid"
    :aria-label="ariaLabel"
    :clear-label="clearLabel"
    role="spinbutton"
    :inputmode="inputMode"
    :aria-valuenow="model ?? undefined"
    :aria-valuemin="min"
    :aria-valuemax="max"
    @update:model-value="onText"
    @keydown="onKeydown"
    @focus="focused = true"
    @blur="onBlur"
    @clear="onClear"
  >
    <template
      v-if="$slots.suffix"
      #suffix
    >
      <slot name="suffix"></slot>
    </template>

    <!-- A readonly value cannot change, so it has nothing to step. -->
    <template
      v-if="!isReadonly"
      #actions
    >
      <button
        type="button"
        class="c-input-number__step"
        tabindex="-1"
        :aria-label="decreaseName"
        :title="`${decreaseName} (↓)`"
        :disabled="!canDecrease"
        @pointerdown="press(-1, $event)"
        @pointerup="releasePress"
        @pointerleave="onPointerLeave"
        @pointercancel="cancelPress"
        @click="onButtonClick(-1)"
      >
        <CIcon name="minus" />
      </button>

      <button
        type="button"
        class="c-input-number__step"
        tabindex="-1"
        :aria-label="increaseName"
        :title="`${increaseName} (↑)`"
        :disabled="!canIncrease"
        @pointerdown="press(1, $event)"
        @pointerup="releasePress"
        @pointerleave="onPointerLeave"
        @pointercancel="cancelPress"
        @click="onButtonClick(1)"
      >
        <CIcon name="plus" />
      </button>
    </template>
  </CInput>
</template>

<style scoped>
  /* Tabular digits, so the number does not shift as it changes. */
  .c-input-number :deep(.c-input__control) {
    font-variant-numeric: tabular-nums;
  }

  /* The design system's stepper: minus then plus, nothing drawn around
     them, each the full height of the box. */
  .c-input-number :deep(.c-input__actions) {
    gap: 0;
    min-width: auto;
  }

  .c-input-number__step {
    --icon-size: var(--inp-affix-icon);

    display: grid;
    place-items: center;
    align-self: stretch;
    width: var(--inp-step-w);
    padding: 0;
    color: var(--inp-affix-fg);
    cursor: pointer;
    touch-action: manipulation;
    user-select: none;
    background: none;
    border: none;
    border-radius: var(--radius-sm);
    transition:
      color var(--dur-fast),
      transform var(--dur-fast);
  }

  .c-input-number__step:hover {
    color: var(--inp-affix-fg-hover);
  }

  .c-input-number__step:active {
    color: var(--inp-affix-fg-hover);
    transform: scale(0.88);
  }

  .c-input-number__step:disabled {
    color: var(--inp-step-fg-disabled);
    cursor: not-allowed;
    transform: none;
  }

  .c-input-number--touch .c-input-number__step {
    width: var(--inp-step-w-touch);
  }
</style>
