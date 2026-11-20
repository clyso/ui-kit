import {
  computed,
  inject,
  provide,
  type ComputedRef,
  type InjectionKey,
} from 'vue';

/** What a `CForm` tells every control inside it, however deep. */
export interface FormState {
  /** The whole form is disabled. */
  disabled: ComputedRef<boolean>;
  /** The whole form is read-only. */
  readonly: ComputedRef<boolean>;
}

export const FORM_STATE_INJECTION_KEY: InjectionKey<FormState> =
  Symbol('clyso-form-state');

export function provideFormState(state: FormState): void {
  provide(FORM_STATE_INJECTION_KEY, state);
}

/**
 * A control's own `disabled` and `readonly`, or its form's: a control in a
 * disabled `CForm` is disabled whatever its own prop says. Outside a form
 * it is the control's own.
 */
export function useFormState(
  own: () => { disabled?: boolean; readonly?: boolean },
): { isDisabled: ComputedRef<boolean>; isReadonly: ComputedRef<boolean> } {
  const form = inject(FORM_STATE_INJECTION_KEY, undefined);

  return {
    isDisabled: computed(
      () => !!own().disabled || (form?.disabled.value ?? false),
    ),
    isReadonly: computed(
      () => !!own().readonly || (form?.readonly.value ?? false),
    ),
  };
}

const OUTSIDE_FORM: FormState = {
  disabled: computed(() => false),
  readonly: computed(() => false),
};

/**
 * Called by an overlay (a modal, a drawer, a popover's panel): what it
 * draws is elsewhere in the page and looks apart from the form it was
 * written in, so the form's disabled and read-only states stop at it.
 */
export function resetFormState(): void {
  provide(FORM_STATE_INJECTION_KEY, OUTSIDE_FORM);
}
