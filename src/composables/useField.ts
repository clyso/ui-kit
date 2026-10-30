import {
  computed,
  inject,
  onBeforeUnmount,
  provide,
  type ComputedRef,
  type InjectionKey,
} from 'vue';

/**
 * What a `CField` tells the control it wraps.
 *
 * The spec describes this as "the control inside gets an error border", which
 * in CSS means a descendant selector reaching from one component into another.
 * That couples their stylesheets and breaks the one-rule-per-variant rule, so
 * the wiring goes through provide/inject instead: the field passes down the id
 * and the error state, and the control applies them to itself.
 *
 * It also carries the accessibility wiring, which cannot be done in CSS at all:
 * the `for`/`id` pairing, `aria-describedby` pointing at the hint or the error
 * text, and `aria-invalid`.
 */
export interface FieldContext {
  /** Id the control must use, so the field's `<label for>` resolves. */
  controlId: ComputedRef<string>;
  /** Whether the field is in an error state. */
  isInvalid: ComputedRef<boolean>;
  /** Id of the hint or error element, for `aria-describedby`. */
  describedBy: ComputedRef<string | undefined>;
  /** Whether the field is marked required. */
  isRequired: ComputedRef<boolean>;
  /** Id of the field's label, for a group to be named by it. */
  labelId: ComputedRef<string>;
  /**
   * Called by a group of controls (radios): the field's label then names
   * the group instead of pointing at one control with `for`.
   */
  setGroup: (isGroup: boolean) => void;
}

export const FIELD_INJECTION_KEY: InjectionKey<FieldContext> =
  Symbol('clyso-field');

export function provideField(context: FieldContext): void {
  provide(FIELD_INJECTION_KEY, context);
}

/**
 * Read from a control. Returns nulls when the control is used standalone —
 * a control outside a field is a supported case, not an error.
 */
export function useFieldControl(options: { group?: boolean } = {}): {
  fieldId: ComputedRef<string | undefined>;
  fieldInvalid: ComputedRef<boolean>;
  fieldDescribedBy: ComputedRef<string | undefined>;
  fieldRequired: ComputedRef<boolean>;
  fieldLabelId: ComputedRef<string | undefined>;
} {
  const field = inject(FIELD_INJECTION_KEY, undefined);

  if (field && options.group) {
    field.setGroup(true);
    onBeforeUnmount(() => field.setGroup(false));
  }

  return {
    fieldId: computed(() => field?.controlId.value),
    fieldInvalid: computed(() => field?.isInvalid.value ?? false),
    fieldDescribedBy: computed(() => field?.describedBy.value),
    fieldRequired: computed(() => field?.isRequired.value ?? false),
    fieldLabelId: computed(() => field?.labelId.value),
  };
}
