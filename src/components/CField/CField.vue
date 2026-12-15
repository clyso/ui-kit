<script setup lang="ts">
  import {
    computed,
    inject,
    nextTick,
    onBeforeUpdate,
    ref,
    useId,
    useSlots,
    warn,
    watch,
    watchEffect,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { provideField } from '../../composables/useField';
  import type { FormRule } from '../../types/form';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import { FORM_INJECTION_KEY } from '../CForm/formContext';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'id'> {
    /**
     * The text above the control that says what it is for. It is a `<label>`
     * element, so it also names the control for screen readers.
     */
    label?: string;

    /**
     * A short line under the control, such as the expected format, an
     * example or a limit. While there is an error, the error replaces it.
     */
    hint?: string;

    /**
     * The error message: what is wrong and how to fix it, such as "Port must
     * be 1–65535, got 70000". While it is set, the label and the message turn
     * red, the control gets a red frame and `aria-invalid`, and screen
     * readers announce the message. Set it on submit, or when the focus
     * leaves the field for a format check; never on every keystroke. Set it
     * to `true` to mark the field as wrong and show the message from the
     * `error` slot, for a message that holds a link or a button.
     */
    error?: string | boolean;

    /**
     * Marks the field as required with an asterisk after the label. Screen
     * readers skip the asterisk and announce that the control itself is
     * required.
     */
    required?: boolean;

    /**
     * The `id` of the control. When it is left out, the field makes up a unique
     * one.
     */
    id?: string;

    /**
     * Inside a `CForm`, the place of the value in the form's `model`: a key
     * (`bucket`) or a path (`quota.size`). The form's rules for this name
     * apply, their message shows in this field (an `error` set on the field
     * wins), and the value is checked when it changes or when the focus
     * leaves the field. Outside a form, it does nothing.
     */
    name?: string;

    /**
     * Inside a `CForm`, rules for this field only. They are checked after the
     * form's rules for the same `name`.
     */
    rules?: FormRule | FormRule[];
  }

  const props = withDefaults(defineProps<Props>(), {
    label: undefined,
    hint: undefined,
    error: undefined,
    required: undefined,
    id: undefined,
    name: undefined,
    rules: undefined,
  });

  defineSlots<{
    /** The control, such as a `CInput`, a `CTextarea` or a `CSelect`. */
    default?: () => unknown;
    /** Your own content in place of the `label` text, for text with markup. */
    label?: () => unknown;
    /** Your own content in place of the `hint` text. */
    hint?: () => unknown;
    /**
     * Your own content in place of the `error` text, for a message with a
     * link or a button.
     */
    error?: () => unknown;
    /**
     * Content right after the label's text, such as a `CHelpTip` that
     * explains the field. It stays outside the label, so it is not part of
     * the field's name.
     */
    'label-after'?: () => unknown;
    /**
     * Content at the end of the label's line, outside the label: an action
     * for the field, such as "Generate" or "Forgot password?".
     */
    'label-end'?: () => unknown;
  }>();

  // ── In a form ──

  const form = inject(FORM_INJECTION_KEY, undefined);
  const root = ref<HTMLElement | null>(null);

  const ownRules = computed<FormRule[]>(() => {
    if (!props.rules) {
      return [];
    }

    return Array.isArray(props.rules) ? props.rules : [props.rules];
  });

  const rules = computed(() =>
    form && props.name
      ? form.rulesOf(props.name, ownRules.value)
      : ownRules.value,
  );

  // Left out, the asterisk shows when a rule of the field is `required`.
  const isRequired = computed(
    () => props.required ?? rules.value.some((rule) => rule.required),
  );

  // The control's own message about what it holds: text typed that it
  // does not take.
  const controlError = ref<string | undefined>(undefined);

  // An error set on the field wins over the control's, the control's over
  // the form's: the form's "required" does not hold while text is typed.
  const shownError = computed(() => {
    if (props.error !== undefined && props.error !== '') {
      return props.error;
    }

    if (controlError.value) {
      return controlError.value;
    }

    return form && props.name ? form.errors[props.name] : undefined;
  });

  // Only a field with a name is the form's: rules without one would check
  // nothing on screen and could stop a submit unseen.
  watchEffect(() => {
    if (form && !props.name && ownRules.value.length) {
      warn('CField: `rules` need a `name` to be checked by the form.');
    }
  });

  // The user is working in this field: while the focus is in it, or in a
  // list or a panel it opened (teleported, named by its `aria-controls`).
  // A press counts too, for a control the browser does not focus on a
  // click (a checkbox in Safari), but only until the click it makes is
  // over: a press on the hint or the gap engages nothing after that.
  const engaged = ref(false);

  function ownsTarget(target: EventTarget | null): boolean {
    const element = root.value;

    if (!(target instanceof Node) || !element) {
      return false;
    }

    if (element.contains(target)) {
      return true;
    }

    return [...element.querySelectorAll('[aria-controls]')].some((control) =>
      document
        .getElementById(control.getAttribute('aria-controls') ?? '')
        ?.contains(target),
    );
  }

  if (form) {
    watchEffect((onCleanup) => {
      const name = props.name;

      if (!name) {
        return;
      }

      onCleanup(
        form.register({
          name: () => name,
          rules: () => ownRules.value,
          label: () => props.label,
          element: () => root.value,
          controlError: () => controlError.value,
        }),
      );
    });

    watch(
      () => (props.name ? form.valueOf(props.name) : undefined),
      () => {
        if (props.name) {
          form.onChange(props.name, engaged.value);
        }
      },
      { deep: true },
    );

    // The control's message coming or going is a change of the field too.
    watch(controlError, () => {
      if (props.name) {
        form.onChange(props.name, engaged.value);
      }
    });
  }

  function onFocusIn(): void {
    engaged.value = true;
  }

  function onPointerDown(): void {
    if (!form || !props.name) {
      return;
    }

    engaged.value = true;
    window.addEventListener(
      'pointerup',
      () => {
        // After the click and the change it makes have been handled.
        setTimeout(() => {
          if (!ownsTarget(document.activeElement)) {
            engaged.value = false;
          }
        });
      },
      { once: true, capture: true },
    );
  }

  // Left, not moved inside: from the input to the select's clear button, or
  // into the list it opened, is still the same field.
  function onFocusOut(event: FocusEvent): void {
    if (ownsTarget(event.relatedTarget)) {
      return;
    }

    engaged.value = false;

    if (form && props.name) {
      form.onBlur(props.name);
    }
  }

  // ── The field ──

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

  const isInvalid = computed(() => !!shownError.value);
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
    isRequired,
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
    setControlError: (value) => {
      controlError.value = value || undefined;
    },
    formChecked: computed(() => !!form && !!props.name),
  });

  // A message coming or going slides the field open or shut. One replacing
  // another (an error in place of the hint, or the hint back) slides only
  // the difference in height, measured around the change: CSS cannot
  // transition from `auto`.
  const message = ref<HTMLElement | null>(null);
  // The slide under way: only its own end lets go of the height.
  let slide: Animation | undefined;

  watch(
    () => [shownError.value, props.hint],
    async () => {
      const element = message.value;

      if (!element || !hasMessage()) {
        return;
      }

      const from = element.offsetHeight;

      await nextTick();
      slideHeight(element, from);
    },
    { flush: 'pre' },
  );

  // The start is drawn before the end is set, or nothing slides. The height
  // is let go when the slide ends or stops, so a message that wraps later,
  // in a field that narrows, is not cut. Where nothing slides (reduced
  // motion) the message takes its own height at once.
  function slideHeight(element: HTMLElement, from: number): void {
    const eases = getComputedStyle(element)
      .transitionDuration.split(',')
      .some((time) => parseFloat(time) > 0);

    slide = undefined;
    element.style.transition = 'none';
    element.style.height = '';

    const to = element.offsetHeight;
    const moves = eases && from !== to;

    if (moves) {
      element.style.height = `${from}px`;
      void element.offsetHeight;
    }

    element.style.transition = '';

    if (!moves) {
      return;
    }

    element.style.height = `${to}px`;

    const own = element
      .getAnimations?.()
      .find(
        (animation) =>
          (animation as CSSTransition).transitionProperty === 'height',
      );

    if (!own) {
      element.style.height = '';

      return;
    }

    slide = own;

    const letGo = (): void => {
      if (slide === own) {
        slide = undefined;
        element.style.height = '';
      }
    };

    own.finished.then(letGo, letGo);
  }

  // `<label for>` focuses only a native control. A select drawn as a
  // combobox element (not an <input>) is focused from here, so a click on
  // its label does what it does for every other control.
  const LABELABLE = [
    'INPUT',
    'SELECT',
    'TEXTAREA',
    'BUTTON',
    'METER',
    'OUTPUT',
    'PROGRESS',
  ];

  function onLabelClick(event: MouseEvent): void {
    if (isGroup.value || (event.target as Element).closest('a, button')) {
      return;
    }

    const control = document.getElementById(controlId.value);

    if (control && !LABELABLE.includes(control.tagName)) {
      control.focus();
    }
  }
</script>

<template>
  <div
    ref="root"
    class="c-field"
    :class="{ 'c-field--error': isInvalid }"
    @focusin="onFocusIn"
    @pointerdown="onPointerDown"
    @focusout="onFocusOut"
  >
    <div
      v-if="
        label || $slots.label || $slots['label-after'] || $slots['label-end']
      "
      class="c-field__head"
    >
      <component
        :is="isGroup ? 'span' : 'label'"
        v-if="label || $slots.label"
        :id="labelId"
        class="c-field__label"
        :for="isGroup ? undefined : controlId"
        @click="onLabelClick"
      >
        <slot name="label">{{ label }}</slot>
        <span
          v-if="isRequired"
          class="c-field__required"
          aria-hidden="true"
          >*</span
        >
      </component>

      <span
        v-if="$slots['label-after']"
        class="c-field__label-after"
      >
        <slot name="label-after"></slot>
      </span>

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
              typeof shownError === 'string' ? shownError : ''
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

  /* The label, what follows it close by, and an action at the line's end
     kept clear of them. */
  .c-field__head {
    display: flex;
    align-items: baseline;
  }

  .c-field__label-after {
    display: inline-flex;
    align-items: center;
    margin-inline-start: var(--space-1);
  }

  .c-field__label-end {
    padding-inline-start: var(--space-3);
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
    margin-left: var(--fld-required-gap);
    color: var(--fld-required-fg);
  }

  /* No room is kept for a message while there is none: the region takes back
     the field's gap, and the message carries it inside the height that
     slides. */
  .c-field__messages {
    margin-top: calc(-1 * var(--d-field-gap));
  }

  /* The hint under an error is out of flow, so the message is exactly as
     tall as the one showing. A `CButton variant="link"` in it takes the
     message's colour, pointed at and pressed too, as a link does. */
  .c-field__message {
    --btn-link-fg: currentColor;
    --btn-link-fg-hover: currentColor;
    --btn-link-fg-active: currentColor;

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

  /* A message of several lines (every file an upload zone turned down)
     keeps them. */
  .c-field__error {
    display: block;
    color: var(--fld-error-fg);
    white-space: pre-line;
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
      transform: translateY(var(--fld-message-enter-y));
    }
  }
</style>
