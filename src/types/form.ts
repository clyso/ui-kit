/**
 * What a custom check returns: a message says what is wrong, anything else
 * (`undefined`, `''`, `true`) passes. `false` fails with the rule's
 * `message`. A Promise of any of these for a check that asks a server.
 */
export type FormValidatorResult = string | boolean | undefined | null | void;

/**
 * A custom check on one value: "Name taken". Gets the value and the whole
 * model, for a check that compares two fields.
 */
export type FormValidator = (
  value: unknown,
  model: Record<string, unknown>,
) => FormValidatorResult | Promise<FormValidatorResult>;

/**
 * One rule of a field. The checks of a rule run in this order: `required`,
 * `min`/`max`, `pattern`, `validator`; the first that fails gives the
 * message. `min`, `max` and `pattern` pass an empty value: only `required`
 * asks for one.
 */
export interface FormRule {
  /**
   * A value is needed. Empty is `undefined`, `null`, an empty array, and
   * text with nothing but spaces in it.
   */
  required?: boolean;

  /**
   * The least it may be: characters of a text, items of an array, the
   * value of a number.
   */
  min?: number;

  /**
   * The most it may be: characters of a text, items of an array, the
   * value of a number.
   */
  max?: number;

  /** The text must match it: `/^[a-z0-9-]+$/`. */
  pattern?: RegExp;

  /**
   * A check of the app's own, sync or async: returns the message, or
   * nothing when the value passes. An async one that a newer check
   * overtakes is ignored.
   */
  validator?: FormValidator;

  /**
   * The message when this rule fails, over the form's `labels`: "Lowercase
   * letters, digits and hyphens only."
   */
  message?: string;
}

/** The rules of a form, by the `name` of the field (`'bucket'`, `'quota.size'`). */
export type FormRules = Record<string, FormRule | FormRule[]>;

/**
 * When a field is checked before the form is first sent. After the first
 * submit (or `validate()`), every field is checked on each change and blur,
 * whatever this says.
 *
 * - `submit` — not before the first submit: nothing turns red while the
 *   form is filled in for the first time.
 * - `blur` — from the first time the field is left, then on each change:
 *   the timing `CField` recommends.
 * - `change` — from the first change.
 */
export type FormValidateOn = 'submit' | 'blur' | 'change';

/** The messages of the built-in checks, for another language. */
export interface FormLabels {
  /** A `required` field left empty; gets the field's label, if it has one. */
  required: (label?: string) => string;
  /** A text shorter than `min`. */
  minLength: (min: number) => string;
  /** A text longer than `max`. */
  maxLength: (max: number) => string;
  /** An array with fewer than `min` items. */
  minItems: (min: number) => string;
  /** An array with more than `max` items. */
  maxItems: (max: number) => string;
  /** A number under `min`. */
  minValue: (min: number) => string;
  /** A number over `max`. */
  maxValue: (max: number) => string;
  /** A text that does not match `pattern`. */
  pattern: string;
  /** A `validator` that returned `false`, with no `message` on its rule. */
  invalid: string;
}

/** The messages on screen, by the field's `name`. */
export type FormErrors = Record<string, string>;
