import {
  computed,
  inject,
  onBeforeUnmount,
  provide,
  useId,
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
  /**
   * Id of the field's label, for a group to be named by it. `undefined`
   * while the field shows no label.
   */
  labelId: ComputedRef<string | undefined>;
  /**
   * Called by a control as it is set up. The first one takes the field's
   * id, so `<label for>` points at it; later ones make their own.
   */
  claimControlId: () => boolean;
  /** Called by the control holding the field's id as it goes. */
  releaseControlId: () => void;
  /**
   * Called by a group of controls (radios): the field's label then names
   * the group instead of pointing at one control with `for`.
   */
  setGroup: (isGroup: boolean) => void;
  /**
   * Called by a control with a message of its own about what it holds
   * (text typed that is not a value it takes), or `undefined` once it is
   * gone. The field shows it in place of the form's message, and a `CForm`
   * counts it as the field's error.
   */
  setControlError: (message: string | undefined) => void;
  /** A `CForm` checks this field: it has a `name` in one. */
  formChecked: ComputedRef<boolean>;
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
export function useFieldControl(
  options: { group?: boolean; claimId?: boolean } = {},
): {
  fieldId: ComputedRef<string | undefined>;
  fieldInvalid: ComputedRef<boolean>;
  fieldDescribedBy: ComputedRef<string | undefined>;
  fieldRequired: ComputedRef<boolean>;
  fieldLabelId: ComputedRef<string | undefined>;
  /** The field's label names this control, so its own `label` gives way. */
  fieldLabelled: ComputedRef<boolean>;
  /** A `CForm` checks the field around this control. */
  fieldFormChecked: ComputedRef<boolean>;
  /**
   * Tells the field what is wrong with what the control holds, or
   * `undefined` when nothing is. Cleared as the control goes.
   */
  reportError: (message: string | undefined) => void;
} {
  const field = inject(FIELD_INJECTION_KEY, undefined);
  const ownId = useId();

  if (field && options.group) {
    field.setGroup(true);
    onBeforeUnmount(() => field.setGroup(false));
  }

  const claimsId =
    !!field && (options.claimId ?? !options.group) && field.claimControlId();

  if (field && claimsId) {
    onBeforeUnmount(() => field.releaseControlId());
  }

  let reported = false;

  function reportError(message: string | undefined): void {
    if (!field || (!reported && !message)) {
      return;
    }

    reported = !!message;
    field.setControlError(message);
  }

  if (field) {
    onBeforeUnmount(() => reportError(undefined));
  }

  return {
    fieldId: computed(() => {
      if (!field) {
        return undefined;
      }

      return claimsId ? field.controlId.value : ownId;
    }),
    fieldInvalid: computed(() => field?.isInvalid.value ?? false),
    fieldDescribedBy: computed(() => field?.describedBy.value),
    fieldRequired: computed(() => field?.isRequired.value ?? false),
    fieldLabelId: computed(() => field?.labelId.value),
    fieldLabelled: computed(
      () => (claimsId || !!options.group) && !!field?.labelId.value,
    ),
    fieldFormChecked: computed(() => field?.formChecked.value ?? false),
    reportError,
  };
}

/** Space-separated ids for `aria-describedby`, or `undefined` for none. */
export function joinIds(...ids: unknown[]): string | undefined {
  const joined = ids
    .filter((id): id is string => typeof id === 'string' && id !== '')
    .join(' ');

  return joined || undefined;
}
