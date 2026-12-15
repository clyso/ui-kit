/**
 * What a custom check returns. A message says what is wrong; `undefined`,
 * `''` or `true` means the value passes. `false` fails with the rule's
 * `message`. A check that asks a server returns a Promise of any of these.
 */
export type FormValidatorResult = string | boolean | undefined | null | void;

/**
 * A custom check of one value, such as "Name taken". It gets the value and
 * the whole model, so it can compare two fields. When the rules have the
 * type `FormRules<Model>`, its arguments get the types of the form's model.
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
 * `min`/`max`, `pattern`, `validator`; the first check that fails gives the
 * message. `min`, `max` and `pattern` let an empty value pass; only
 * `required` demands a value.
 */
export interface FormRule<
  Value = unknown,
  Model extends object = Record<string, unknown>,
> {
  /**
   * The field needs a value. `undefined`, `null`, an empty array, and text
   * made only of spaces count as empty.
   */
  required?: boolean;

  /**
   * The smallest allowed size: the number of characters of a text, the
   * number of items in an array, or the value of a number.
   */
  min?: number;

  /**
   * The largest allowed size: the number of characters of a text, the
   * number of items in an array, or the value of a number.
   */
  max?: number;

  /**
   * A regular expression that the text must match, such as `/^[a-z0-9-]+$/`.
   */
  pattern?: RegExp;

  /**
   * Your own check, sync or async. It returns the message, or nothing when
   * the value passes. The result of an async check is ignored if a newer
   * check has started meanwhile. A check that throws (for example, because
   * the server is down) fails with the rule's `message`; the error goes to
   * the console, not to the user.
   */
  // A method, not a property, so a rule of one field's value fits a list
  // of any field's.
  validator?(
    value: Value,
    model: Model,
  ): FormValidatorResult | Promise<FormValidatorResult>;

  /**
   * The message shown when this rule fails, such as "Lowercase letters,
   * digits and hyphens only." It replaces the message from the form's
   * `labels`.
   */
  message?: string;
}

// Depth left for a path: four levels down a model is plenty for a form.
type Down = [never, 0, 1, 2, 3];

// Values a path does not go into: their keys are not fields.
type Leaf = Date | RegExp | ((...args: never[]) => unknown);

/**
 * Every field name of a model, written as a dotted path: `'bucket'`,
 * `'quota.size'`, `'tags.0'`. For a plain `Record<string, unknown>`, any
 * string is allowed.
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

/** The type of the value at a dotted field name of a model. */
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
 * The rules of a form, keyed by the `name` of the field (`'bucket'`,
 * `'quota.size'`). Give it the model's type, as in `FormRules<Bucket>`: a
 * misspelt name is then an error, and each `validator` gets the type of its
 * field.
 */
export type FormRules<Model extends object = Record<string, unknown>> = {
  [Path in FormPath<Model>]?:
    | FormRule<FormPathValue<Model, Path>, Model>
    | FormRule<FormPathValue<Model, Path>, Model>[];
};

/**
 * The type of what a form's template `ref` holds:
 * `const form = ref<FormExpose | null>(null)`, then `<CForm ref="form">`.
 */
export interface FormExpose<Model extends object = Record<string, unknown>> {
  /**
   * Checks every field on screen, or only the fields in `names`, and shows
   * their messages. From then on, each change checks its field again. The
   * promise resolves to `true` when all the checks pass.
   */
  validate: (names?: string[]) => Promise<boolean>;
  /**
   * Checks one field and shows its message. The promise resolves to `true`
   * when the check passes.
   */
  validateField: (name: string) => Promise<boolean>;
  /**
   * Puts back the values that the form started with, and clears every
   * message. With `values` (a record just loaded), it puts those into the
   * model instead and makes them the state that a later reset goes back to.
   */
  reset: (values?: Model) => void;
  /**
   * Removes the messages of the fields in `names`, or of every field,
   * without changing any value.
   */
  clearValidate: (names?: string[]) => void;
  /** The messages on screen, keyed by field name. */
  errors: Readonly<FormErrors>;
}

/**
 * When a field is checked before the form is submitted for the first time.
 * After the first submit (or `validate()`), every field is checked on each
 * change and blur, whatever this says.
 *
 * - `submit` — not before the first submit: nothing turns red while the
 *   user fills in the form for the first time.
 * - `blur` — from the first time the focus leaves the field, and then on
 *   each change. This is the timing that `CField` recommends.
 * - `change` — from the first change.
 */
export type FormValidateOn = 'submit' | 'blur' | 'change';

/**
 * The messages of the built-in checks, set through the form's `labels`. Each
 * one replaces the text from the current language.
 */
export interface FormLabels {
  /**
   * For a `required` field left empty. It gets the field's label, if the
   * field has one.
   */
  required: (label?: string) => string;
  /** For a text shorter than `min`. */
  minLength: (min: number) => string;
  /** For a text longer than `max`. */
  maxLength: (max: number) => string;
  /** For an array with fewer than `min` items. */
  minItems: (min: number) => string;
  /** For an array with more than `max` items. */
  maxItems: (max: number) => string;
  /** For a number below `min`. */
  minValue: (min: number) => string;
  /** For a number above `max`. */
  maxValue: (max: number) => string;
  /** For a text that does not match `pattern`. */
  pattern: string;
  /** For a `validator` that returned `false` when its rule has no `message`. */
  invalid: string;
}

/** The messages on screen, keyed by the field's `name`. */
export type FormErrors = Record<string, string>;
