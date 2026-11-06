<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUpdate,
    ref,
    useId,
    useSlots,
    watch,
  } from 'vue';
  import { provideField } from '../../composables/useField';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';

  interface Props {
    /** What the control is for, above it. Its `<label>` names the control. */
    label?: string;

    /**
     * A short line under the control: the format, an example, a limit. The
     * error takes its place while there is one.
     */
    hint?: string;

    /**
     * What is wrong and how to fix it: "Port must be 1–65535, got 70000".
     * While it is set, the label and the message turn red, the control gets
     * a red frame and `aria-invalid`, and a screen reader is told. Set it on
     * submit, or on blur for a format check; never on every keystroke.
     * `true` marks the field wrong with the message from the `error` slot,
     * for one that holds a link or a button.
     */
    error?: string | boolean;

    /**
     * Marks the field as required: an asterisk after the label (hidden from
     * screen readers, which hear the control's own `required` instead).
     */
    required?: boolean;

    /** Id of the control; one is made up when left out. */
    id?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    label: undefined,
    hint: undefined,
    error: undefined,
    required: false,
    id: undefined,
  });

  defineSlots<{
    /** The control: a `CInput`, a `CTextarea`, a `CSelect`. */
    default?: () => unknown;
    /** In place of the `label` text, for rich content. */
    label?: () => unknown;
    /** In place of the `hint` text. */
    hint?: () => unknown;
    /** In place of the `error` text, for a message with a link or a button. */
    error?: () => unknown;
    /**
     * At the end of the label's line, outside the label: an action about the
     * field, such as "Generate" or "Forgot password?".
     */
    'label-end'?: () => unknown;
  }>();

  const slots = useSlots();
  const ownId = useId();
  const controlId = computed(() => props.id ?? ownId);
  const hintId = computed(() => `${controlId.value}-hint`);
  const errorId = computed(() => `${controlId.value}-error`);
  const labelId = computed(() => `${controlId.value}-label`);
  // Slots are not reactive: which ones are given is copied into refs on
  // every update, so the ids handed to the control follow a slot that
  // comes or goes.
  const labelSlot = ref(slots.label !== undefined);
  const hintSlot = ref(slots.hint !== undefined);

  onBeforeUpdate(() => {
    labelSlot.value = slots.label !== undefined;
    hintSlot.value = slots.hint !== undefined;
  });

  const hasLabel = (): boolean => !!props.label || labelSlot.value;
  let controlIdTaken = false;
  // A group (radios) has no single control for a <label for> to point at:
  // the label then names the group, which points back at it.
  const isGroup = ref(false);

  const isInvalid = computed(() => !!props.error);
  const hasHint = (): boolean =>
    !!props.hint || slots.hint !== undefined || hintSlot.value;
  const hasMessage = (): boolean => hasHint() || isInvalid.value;

  provideField({
    controlId,
    isInvalid,
    // The error replaces the hint, so the control is described by whichever
    // shows.
    describedBy: computed(() => {
      if (isInvalid.value) {
        return errorId.value;
      }

      return hasHint() ? hintId.value : undefined;
    }),
    isRequired: computed(() => props.required),
    labelId: computed(() => (hasLabel() ? labelId.value : undefined)),
    claimControlId: () => {
      if (controlIdTaken) {
        return false;
      }

      controlIdTaken = true;

      return true;
    },
    releaseControlId: () => {
      controlIdTaken = false;
    },
    setGroup: (value) => {
      isGroup.value = value;
    },
  });

  // A message coming or going slides the field open or shut. One replacing
  // another (an error in place of the hint) animates only the difference in
  // height, measured around the change: CSS cannot transition from `auto`.
  const message = ref<HTMLElement | null>(null);
  const messageHeight = ref<string | undefined>(undefined);

  watch(
    () => [props.error, props.hint],
    async () => {
      const element = message.value;

      if (!element || !hasMessage()) {
        return;
      }

      const from = element.offsetHeight;

      await nextTick();
      element.style.height = '';

      const to = element.offsetHeight;

      if (from === to) {
        return;
      }

      messageHeight.value = `${from}px`;
      requestAnimationFrame(() => {
        messageHeight.value = `${to}px`;
      });
    },
    { flush: 'pre' },
  );

  function onMessageTransitionEnd(): void {
    messageHeight.value = undefined;
  }
</script>

<template>
  <div
    class="c-field"
    :class="{ 'c-field--error': isInvalid }"
  >
    <div
      v-if="label || $slots.label || $slots['label-end']"
      class="c-field__head"
    >
      <component
        :is="isGroup ? 'span' : 'label'"
        v-if="label || $slots.label"
        :id="labelId"
        class="c-field__label"
        :for="isGroup ? undefined : controlId"
      >
        <slot name="label">{{ label }}</slot>
        <span
          v-if="required"
          class="c-field__required"
          aria-hidden="true"
          >*</span
        >
      </component>

      <span
        v-if="$slots['label-end']"
        class="c-field__label-end"
      >
        <slot name="label-end"></slot>
      </span>
    </div>

    <slot></slot>

    <!-- Polite, not role="alert": a form with five errors on submit would
         otherwise shout all five at once. The region is always there, so an
         error put into it is announced. -->
    <div
      class="c-field__messages"
      aria-live="polite"
    >
      <CCollapseTransition :show="hasMessage()">
        <div
          ref="message"
          class="c-field__message"
          :style="{ height: messageHeight }"
          @transitionend.self="onMessageTransitionEnd"
        >
          <span
            v-if="hasHint()"
            :id="hintId"
            class="c-field__hint"
            :class="{ 'c-field__hint--hidden': isInvalid }"
            :aria-hidden="isInvalid || undefined"
          >
            <slot name="hint">{{ hint }}</slot>
          </span>

          <span
            v-if="isInvalid"
            :id="errorId"
            class="c-field__error"
          >
            <slot name="error">{{
              typeof error === 'string' ? error : ''
            }}</slot>
          </span>
        </div>
      </CCollapseTransition>
    </div>
  </div>
</template>

<style scoped>
  .c-field {
    display: flex;
    flex-direction: column;
    gap: var(--d-field-gap);
    min-width: 0;
  }

  .c-field__head {
    display: flex;
    gap: var(--space-3);
    align-items: baseline;
  }

  .c-field__label-end {
    margin-left: auto;
    font-size: var(--fld-hint-size);
  }

  .c-field__label {
    font-family: var(--font-sans);
    font-size: var(--fld-label-size);
    font-weight: 500;
    color: var(--fld-label-fg);
  }

  .c-field__required {
    margin-left: 2px;
    color: var(--fld-required-fg);
  }

  /* No room is kept for a message while there is none: the region takes back
     the field's gap, and the message carries it inside the height that
     slides. */
  .c-field__messages {
    margin-top: calc(-1 * var(--d-field-gap));
  }

  /* The hint under an error is out of flow, so the message is exactly as
     tall as the one showing. */
  .c-field__message {
    position: relative;
    overflow: hidden;
    box-sizing: border-box;
    padding-top: var(--d-field-gap);
    font-family: var(--font-sans);
    font-size: var(--fld-hint-size);
    line-height: 1.45;
    transition: height var(--dur-base) var(--ease-out-soft);
  }

  .c-field__hint {
    display: block;
    color: var(--fld-hint-fg);
    transition: opacity var(--dur-base) var(--ease-out-soft);
  }

  .c-field__hint--hidden {
    position: absolute;
    inset: var(--d-field-gap) 0 auto;
    opacity: 0;
  }

  .c-field__error {
    display: block;
    color: var(--fld-error-fg);
  }

  /* A link in a message is part of the sentence: its colour, set apart by
     weight. */
  .c-field__message :deep(a) {
    font-weight: 600;
    color: inherit;
    text-decoration: none;
  }

  .c-field--error .c-field__error {
    animation: c-field-error-open var(--dur-base) var(--ease-out-soft);
  }

  /* Error rule: the label turns red too, since people scan the labels, not
     the small text. */
  .c-field--error .c-field__label {
    color: var(--fld-error-fg);
  }

  @keyframes c-field-error-open {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
  }
</style>
