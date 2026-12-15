<script setup lang="ts">
  import { computed, nextTick, useSlots, type StyleValue } from 'vue';
  import { controlAttrs, type InputAttributes } from '../../helpers/attrs';
  import { hasContent } from '../../helpers/slots';
  import { joinIds, useFieldControl } from '../../composables/useField';
  import { useFormState } from '../../composables/useFormState';

  // Attributes go to the <input>: `name`, `data-testid`, `title`. A class
  // and a style go to the label, which is what a layout places.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`InputHTMLAttributes`) go to the `<input>`, `class` and
  // `style` to the `<label>` around it.
  interface Props extends /* @vue-ignore */ Omit<
    InputAttributes,
    'disabled' | 'readonly'
  > {
    /**
     * Turns the switch off: it looks dimmed and cannot be flipped. It still
     * shows whether it is on.
     */
    disabled?: boolean;

    /**
     * The switch looks normal and can take focus, but the user cannot flip
     * it.
     */
    readonly?: boolean;

    /**
     * Marks the switch as wrong: its track turns red, and screen readers
     * hear that the value is invalid (`aria-invalid`). Use it for a switch
     * outside a `CField`; inside a field, the field's `error` does this.
     */
    invalid?: boolean;

    /**
     * The text after the switch. For text with markup, use the default slot
     * instead.
     */
    label?: string;

    /**
     * The name that screen readers announce for a switch with no text
     * beside it.
     */
    ariaLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    readonly: false,
    invalid: false,
    label: undefined,
    ariaLabel: undefined,
  });

  // The form's disabled and read-only states reach the control here.
  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));

  // Read-only (its own `readonly`, or a read-only form): the click that would change it is
  // refused, so the browser keeps the old state; it stays focusable.
  function refuseInReadonly(event: Event): void {
    if (isReadonly.value) {
      event.preventDefault();
    }
  }

  /**
   * Whether the switch is on. A switch is for a setting that takes effect at
   * once; for a choice applied by a Save button, use a checkbox.
   */
  const model = defineModel<boolean>({ default: false });

  defineSlots<{
    /** The text after the switch. Clicking the text also flips the switch. */
    default?: () => unknown;
  }>();

  const slots = useSlots();
  // Slots are not reactive, so this is read on every render.
  const hasText = (): boolean => !!props.label || hasContent(slots.default?.());
  const field = useFieldControl();
  const isInvalid = computed(() => props.invalid || field.fieldInvalid.value);

  // A parent that does not take the new value leaves the model as it was,
  // and Vue does not touch an input whose binding did not change.
  function onChange(event: Event): void {
    const input = event.target as HTMLInputElement;

    model.value = input.checked;
    void nextTick(() => {
      input.checked = model.value;
    });
  }
</script>

<template>
  <label
    class="c-switch"
    :style="$attrs.style as StyleValue"
    :class="[
      $attrs.class,
      {
        'c-switch--on': model,
        'c-switch--disabled': isDisabled,
        'c-switch--invalid': isInvalid,
      },
    ]"
  >
    <!-- A real checkbox announced as a switch: Space flips it, Enter is
         left to submit the form. -->
    <input
      v-bind="controlAttrs($attrs)"
      :id="field.fieldId.value ?? ($attrs.id as string | undefined)"
      class="c-switch__input"
      type="checkbox"
      role="switch"
      :checked="model"
      :aria-checked="model"
      :disabled="isDisabled"
      :required="
        field.fieldRequired.value || ($attrs.required as boolean | undefined)
      "
      :aria-invalid="isInvalid || undefined"
      :aria-describedby="
        joinIds(field.fieldDescribedBy.value, $attrs['aria-describedby'])
      "
      :aria-label="hasText() ? undefined : ariaLabel"
      :aria-readonly="isReadonly || undefined"
      @click="refuseInReadonly"
      @change="onChange"
    />

    <span
      class="c-switch__track"
      aria-hidden="true"
    >
      <span class="c-switch__thumb"></span>
    </span>

    <span
      v-if="hasText()"
      class="c-switch__label"
    >
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<style src="../CCheckbox/hidden-input.css"></style>

<style scoped>
  .c-switch {
    --_track: var(--switch-track);
    --_ring: var(--switch-track-ring);
    --_thumb: var(--switch-thumb-bg);

    position: relative;
    display: inline-flex;
    gap: var(--switch-gap);
    align-items: center;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: var(--choice-fg);
    cursor: pointer;
  }

  .c-switch__track {
    position: relative;
    flex: none;
    width: var(--switch-w);
    height: var(--switch-h);
    background: var(--_track);
    border-radius: var(--radius-pill);
    box-shadow: var(--_ring);
    transition:
      background-color var(--dur-base) var(--ease-precise),
      box-shadow var(--dur-base) var(--ease-precise);
  }

  .c-switch__thumb {
    position: absolute;
    top: calc((var(--switch-h) - var(--switch-thumb)) / 2);
    left: calc((var(--switch-h) - var(--switch-thumb)) / 2);
    width: var(--switch-thumb);
    height: var(--switch-thumb);
    background: var(--_thumb);
    border-radius: 50%;
    box-shadow: var(--switch-thumb-shadow);
    transition:
      transform var(--dur-base) var(--ease-precise),
      background-color var(--dur-base) var(--ease-precise);
  }

  .c-switch--on .c-switch__track {
    --_track: var(--switch-on-track);
    --_ring: var(--switch-on-ring);
    --_thumb: var(--switch-on-thumb-bg);
  }

  .c-switch--on .c-switch__thumb {
    transform: translateX(calc(var(--switch-w) - var(--switch-h)));
  }

  .c-switch:hover .c-switch__track {
    box-shadow: var(--_ring), var(--choice-hover-ring);
  }

  /* `--_ring` is never `none`: a shadow list holding it is dropped whole,
     focus ring and all. */
  .c-switch__input:focus-visible + .c-switch__track {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--_ring), var(--ring-out);
  }

  /* A switch has no border, so in error its track goes red. */
  .c-switch--invalid .c-switch__track {
    --_track: var(--switch-error-track);
    --_ring: var(--switch-error-ring);
  }

  .c-switch--invalid.c-switch--on .c-switch__track {
    --_track: var(--switch-error-on-track);
    --_ring: 0 0 0 0 transparent;

    outline: var(--choice-error-on-outline);
    outline-offset: var(--choice-error-on-outline-offset);
  }

  .c-switch--disabled {
    color: var(--choice-disabled-fg);
    cursor: not-allowed;
  }

  .c-switch--disabled .c-switch__track,
  .c-switch--disabled:hover .c-switch__track {
    --_track: var(--switch-disabled-track);
    --_ring: 0 0 0 0 transparent;
    --_thumb: var(--switch-disabled-thumb-bg);

    outline: var(--switch-disabled-outline);
    outline-offset: calc(-1 * var(--bw-base));
    box-shadow: none;
  }

  .c-switch--disabled .c-switch__thumb {
    box-shadow: none;
  }

  .c-switch--disabled.c-switch--on .c-switch__track {
    --_track: var(--switch-disabled-on-track);
    --_thumb: var(--switch-disabled-on-thumb-bg);
  }

  /* Forced colours drop the fills: the track gets an edge, an on track the
     system's highlight, a disabled one grey. */
  @media (forced-colors: active) {
    .c-switch__track {
      box-sizing: border-box;
      border: var(--bw-hair) solid CanvasText;
    }

    .c-switch__thumb {
      background: CanvasText;
    }

    .c-switch--on .c-switch__track {
      background: Highlight;
      border-color: Highlight;
    }

    .c-switch--on .c-switch__thumb {
      background: HighlightText;
    }

    .c-switch--disabled .c-switch__track {
      border-color: GrayText;
    }

    .c-switch--disabled .c-switch__thumb,
    .c-switch--disabled.c-switch--on .c-switch__track {
      background: GrayText;
    }
  }
</style>
