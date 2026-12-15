<script setup lang="ts" generic="T extends string | number">
  import { computed, nextTick, ref, useId } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useFieldControl } from '../../composables/useField';
  import type { SegmentedOption } from '../../types/segmented';
  import CIcon from '../CIcon/CIcon.vue';
  import { useFormState } from '../../composables/useFormState';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  const props = withDefaults(
    defineProps<
      /* @vue-ignore */ HTMLAttributes & {
        /** The options to choose from: two to four, each with a short label. */
        options: SegmentedOption<T>[];

        /**
         * The height of the bar. `md` follows the density. Use `sm` (30 px)
         * beside a small field or in a toolbar, `lg` (44 px) beside a large
         * field, and `touch` (44 px or more) where the user taps with a
         * finger.
         */
        size?: 'sm' | 'md' | 'lg' | 'touch';

        /**
         * Makes the bar as wide as its container, with the options sharing the
         * width equally.
         */
        block?: boolean;

        /** Turns off every option. The chosen one still looks chosen. */
        disabled?: boolean;

        /**
         * The bar looks normal and can take focus, but the user cannot change
         * the choice.
         */
        readonly?: boolean;

        /**
         * The name that screen readers announce for a bar with no field label
         * above it, such as a view switch in a toolbar. Inside a `CField`, the
         * field's label names the bar.
         */
        ariaLabel?: string;

        /**
         * The `name` attribute that the options' radio inputs share. When it is
         * left out, the bar makes up a unique one.
         */
        name?: string;
      }
    >(),
    {
      size: 'md',
      block: false,
      disabled: false,
      readonly: false,
      ariaLabel: undefined,
      name: undefined,
    },
  );

  // The form's disabled and read-only states reach the control here.
  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));

  // Read-only (its own `readonly` or its form's): the click that would change it is
  // refused, so the browser keeps the old choice; it stays focusable.
  function refuseInReadonly(event: Event): void {
    if (isReadonly.value) {
      event.preventDefault();
    }
  }

  /**
   * The `value` of the chosen option. Its type follows the type of the
   * options: with `SegmentedOption<'list' | 'board'>[]`, you can bind a
   * `ref<'list' | 'board'>` directly. Any union of strings or numbers works.
   */
  const model = defineModel<T>({ required: true });

  const field = useFieldControl({ group: true });
  // Radios that share a name: the browser makes the bar one Tab stop and the
  // arrow keys move the choice; this component is only the skin.
  const ownName = useId();
  const groupName = computed(() => props.name ?? ownName);
  const root = ref<HTMLElement | null>(null);

  // The browser has already moved the check; a parent that refuses the new
  // value leaves every binding as it was, so Vue would not put it back.
  function choose(value: T): void {
    model.value = value;
    void nextTick(() => {
      root.value
        ?.querySelectorAll<HTMLInputElement>('.c-segmented__input')
        .forEach((input, index) => {
          input.checked = props.options[index]?.value === model.value;
        });
    });
  }
</script>

<template>
  <div
    ref="root"
    class="c-segmented"
    :class="[
      `c-segmented--${size}`,
      {
        'c-segmented--block': block,
        'c-segmented--disabled': isDisabled,
        'c-segmented--invalid': field.fieldInvalid.value,
      },
    ]"
    role="radiogroup"
    :aria-readonly="isReadonly || undefined"
    :aria-labelledby="field.fieldLabelId.value"
    :aria-label="field.fieldLabelled.value ? undefined : ariaLabel"
    :aria-describedby="field.fieldDescribedBy.value"
    :aria-disabled="isDisabled || undefined"
    :aria-invalid="field.fieldInvalid.value || undefined"
    :aria-required="field.fieldRequired.value || undefined"
  >
    <label
      v-for="option in options"
      :key="option.value"
      class="c-segmented__item"
      :class="{
        'c-segmented__item--disabled': isDisabled || option.disabled,
      }"
      :title="option.iconOnly ? option.label : undefined"
    >
      <input
        class="c-segmented__input"
        type="radio"
        :name="groupName"
        :value="option.value"
        :checked="model === option.value"
        :disabled="isDisabled || option.disabled"
        @click="refuseInReadonly"
        @change="choose(option.value)"
      />
      <span
        class="c-segmented__face"
        :class="{
          'c-segmented__face--on': model === option.value,
          'c-segmented__face--icon': option.iconOnly,
        }"
      >
        <CIcon
          v-if="option.icon"
          :name="option.icon"
        />
        <span :class="{ 'c-visually-hidden': option.iconOnly }">{{
          option.label
        }}</span>
      </span>
    </label>
  </div>
</template>

<style src="../CCheckbox/hidden-input.css"></style>

<style scoped>
  /* One bar in the input's border, a divider between choices, as tall as
     the input beside it. As wide as its choices wherever it is placed: a
     field or a grid stretches what has no width of its own. */
  .c-segmented {
    --_h: var(--d-input-h);
    --_px: var(--seg-px);
    --_px-icon: var(--seg-px-icon);
    --icon-size: var(--seg-icon);

    display: inline-flex;
    box-sizing: border-box;
    width: fit-content;
    max-width: 100%;
    height: var(--_h);
    overflow: hidden;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    vertical-align: middle;
    border: var(--seg-border);
    border-radius: var(--seg-radius);
    transition: box-shadow var(--dur-base) var(--ease-precise);
  }

  /* Focus lands on the checked radio; the ring goes round the whole bar, as
     round an input, since a ring on the filled face would be lost in it. */
  .c-segmented:has(.c-segmented__input:focus-visible) {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  .c-segmented--sm {
    --_h: var(--inp-h-sm);
    --_px: var(--seg-px-sm);
    --_px-icon: var(--seg-px-icon-sm);

    font-size: var(--inp-font-sm);
  }

  .c-segmented--lg {
    --_h: var(--inp-h-lg);
    --_px: var(--seg-px-lg);

    font-size: var(--inp-font-lg);
  }

  .c-segmented--touch {
    --_h: var(--inp-h-touch);
    --_px: var(--seg-px-touch);
  }

  .c-segmented--block {
    display: flex;
    width: 100%;
  }

  .c-segmented--block .c-segmented__item {
    flex: 1;
  }

  .c-segmented--disabled {
    opacity: var(--seg-disabled-opacity);
  }

  .c-segmented--invalid {
    border-color: var(--inp-border-error);
  }

  .c-segmented__item {
    position: relative;
    display: inline-flex;
    min-width: 0;
    cursor: pointer;
  }

  .c-segmented__item + .c-segmented__item {
    border-left: var(--seg-border);
  }

  .c-segmented__item--disabled {
    cursor: not-allowed;
  }

  .c-segmented__face {
    display: inline-flex;
    flex: 1;
    gap: var(--seg-gap);
    align-items: center;
    justify-content: center;
    min-width: 0;
    padding: 0 var(--_px);
    white-space: nowrap;
    color: var(--seg-fg);
    transition:
      background-color var(--dur-base) var(--ease-precise),
      color var(--dur-base) var(--ease-precise);
  }

  .c-segmented__face--icon {
    padding: 0 var(--_px-icon);
  }

  .c-segmented__item:hover
    > .c-segmented__input:not(:disabled)
    + .c-segmented__face:not(.c-segmented__face--on) {
    color: var(--seg-fg-hover);
    background: var(--seg-bg-hover);
    outline: var(--seg-outline-hover, none);
    outline-offset: var(--seg-outline-hover-offset);
  }

  .c-segmented__item:active
    > .c-segmented__input:not(:disabled)
    + .c-segmented__face:not(.c-segmented__face--on) {
    background: var(--seg-bg-press);
  }

  /* Drawn from the model, not `:checked`: the native check can run ahead of
     a value the parent has not taken yet. */
  .c-segmented__face--on {
    font-weight: var(--seg-on-weight);
    color: var(--seg-on-fg);
    background: var(--seg-on-bg);
  }

  .c-segmented__input:disabled + .c-segmented__face {
    color: var(--seg-fg-disabled);
    outline: var(--seg-disabled-outline, none);
    outline-offset: var(--seg-disabled-outline-offset);
  }

  /* A setting that is on stays on when it cannot change. */
  .c-segmented__input:disabled + .c-segmented__face--on {
    color: var(--seg-on-fg);
    outline: var(--seg-on-disabled-outline, none);
  }

  @media (forced-colors: active) {
    .c-segmented__face--on {
      outline: var(--bw-base) solid Highlight;
      outline-offset: calc(-1 * var(--bw-base));
    }
  }
</style>
