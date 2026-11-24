/**
 * What a custom check returns: a message says what is wrong, anything else
 * (`undefined`, `''`, `true`) passes. `false` fails with the rule's
 * `message`. A Promise of any of these for a check that asks a server.
 */
export type FormValidatorResult = string | boolean | undefined | null | void;

/**
 * A custom check on one value: "Name taken". Gets the value and the whole
 * model, for a check that compares two fields. Typed by the form's model
 * when the rules are `FormRules<Model>`.
 */
export type FormValidator<
  Value = unknown,
  Model extends object = Record<string, unknown>,
> = (
  value: Value,
  model: Model,
) => FormValidatorResult | Promise<FormValidatorResult>;

/**
 * One rule of a field. The checks of a rule run in this order: `required`,
 * `min`/`max`, `pattern`, `validator`; the first that fails gives the
 * message. `min`, `max` and `pattern` pass an empty value: only `required`
 * asks for one.
 */
export interface FormRule<
  Value = unknown,
  Model extends object = Record<string, unknown>,
> {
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
   * overtakes is ignored. A check that throws (the server is down) fails
   * with the rule's `message`; the error goes to the console, not to the
   * user.
   */
  // A method, not a property, so a rule of one field's value fits a list
  // of any field's.
  validator?(
    value: Value,
    model: Model,
  ): FormValidatorResult | Promise<FormValidatorResult>;

  /**
   * The message when this rule fails, over the form's `labels`: "Lowercase
   * letters, digits and hyphens only."
   */
  message?: string;
}

// Depth left for a path: four levels down a model is plenty for a form.
type Down = [never, 0, 1, 2, 3];

// Values a path does not go into: their keys are not fields.
type Leaf = Date | RegExp | ((...args: never[]) => unknown);

/**
 * Every field name of a model, dotted: `'bucket'`, `'quota.size'`,
 * `'tags.0'`. A plain `Record<string, unknown>` gives any string.
 */
export type FormPath<Model, Depth extends number = 4> = [Depth] extends [never]
  ? never
  : Model extends readonly (infer Item)[]
    ? `${number}` | `${number}.${FormPath<NonNullable<Item>, Down[Depth]>}`
    : Model extends object
      ? {
          [Key in keyof Model & string]:
            | Key
            | (NonNullable<Model[Key]> extends Leaf
                ? never
                : NonNullable<Model[Key]> extends object
                  ? `${Key}.${FormPath<NonNullable<Model[Key]>, Down[Depth]>}`
                  : never);
        }[keyof Model & string]
      : never;

/** The value at a dotted field name of a model. */
export type FormPathValue<
  Model,
  Path extends string,
> = Path extends `${infer Key}.${infer Rest}`
  ? Key extends keyof Model
    ? FormPathValue<NonNullable<Model[Key]>, Rest>
    : Model extends readonly (infer Item)[]
      ? FormPathValue<NonNullable<Item>, Rest>
      : unknown
  : Path extends keyof Model
    ? Model[Path]
    : Model extends readonly (infer Item)[]
      ? Item
      : unknown;

/**
 * The rules of a form, by the `name` of the field (`'bucket'`,
 * `'quota.size'`). Give it the model's type, `FormRules<Bucket>`, and a
 * misspelt name is an error and each `validator` gets its field's type.
 */
export type FormRules<Model extends object = Record<string, unknown>> = {
  [Path in FormPath<Model>]?:
    | FormRule<FormPathValue<Model, Path>, Model>
    | FormRule<FormPathValue<Model, Path>, Model>[];
};

/**
 * What a form's `ref` holds: `const form = ref<FormExpose | null>(null)`,
 * then `<CForm ref="form">`.
 */
export interface FormExpose<Model extends object = Record<string, unknown>> {
  /**
   * Checks every field on screen, or the `names` given, and shows the
   * messages; from then on each change checks its field again. Resolves
   * whether all passed.
   */
  validate: (names?: string[]) => Promise<boolean>;
  /** Checks one field and shows its message. Resolves whether it passed. */
  validateField: (name: string) => Promise<boolean>;
  /**
   * Puts back the values the form started with and clears every message.
   * Given `values` (the record just loaded), puts those in the model and
   * makes them what a later reset goes back to.
   */
  reset: (values?: Model) => void;
  /**
   * Takes the messages away, of the `names` given or of every field,
   * without changing a value.
   */
  clearValidate: (names?: string[]) => void;
  /** The messages on screen, by name. */
  errors: Readonly<FormErrors>;
}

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
