import { type ComputedRef, type InjectionKey, warn } from 'vue';
import type { FormLabels, FormRule } from '../../types/form';

/** One `CField` with a `name`, as the form knows it. */
export interface FormItemEntry {
  /** The path in the model. */
  name: () => string;
  /** The item's own rules, checked after the form's. */
  rules: () => FormRule[];
  /** The item's label, for the "required" message. */
  label: () => string | undefined;
  /** The item's element: the first invalid one in the page takes the focus. */
  element: () => HTMLElement | null;
  /**
   * The control's own message about what it holds (text typed that is not
   * a value), or `undefined`: while there is one, it is the field's error.
   */
  controlError?: () => string | undefined;
}

/** What a `CForm` gives the `CField`s inside it. */
export interface FormContext {
  /** Messages on screen, by name. */
  errors: Record<string, string>;
  disabled: ComputedRef<boolean>;
  readonly: ComputedRef<boolean>;
  /** The item's rules, the form's first: for the asterisk. */
  rulesOf: (name: string, own: FormRule[]) => FormRule[];
  /** The model's value at a name. */
  valueOf: (name: string) => unknown;
  register: (item: FormItemEntry) => () => void;
  /** The field was left. */
  onBlur: (name: string) => void;
  /**
   * The field's value changed: `byUser` while the user is working in the
   * field, not when the page set it.
   */
  onChange: (name: string, byUser: boolean) => void;
}

export const FORM_INJECTION_KEY: InjectionKey<FormContext> =
  Symbol('clyso-form');

export const DEFAULT_FORM_LABELS: FormLabels = {
  required: (label) =>
    label ? `${label} is required.` : 'This field is required.',
  minLength: (min) => `At least ${min} characters.`,
  maxLength: (max) => `At most ${max} characters.`,
  minItems: (min) => `Choose at least ${min}.`,
  maxItems: (max) => `Choose at most ${max}.`,
  minValue: (min) => `At least ${min}.`,
  maxValue: (max) => `At most ${max}.`,
  pattern: 'Not in the expected format.',
  invalid: 'Not a valid value.',
};

function segments(path: string): string[] {
  return path.split('.').filter((part) => part !== '');
}

/** The value at a dotted path: `quota.size`, `tags.0`. */
export function getPath(model: unknown, path: string): unknown {
  let value = model;

  for (const key of segments(path)) {
    if (value === null || typeof value !== 'object') {
      return undefined;
    }

    value = (value as Record<string, unknown>)[key];
  }

  return value;
}

/** Whether the model has the dotted path, even holding `null`. */
export function hasPath(model: unknown, path: string): boolean {
  let value = model;

  for (const key of segments(path)) {
    if (value === null || typeof value !== 'object' || !(key in value)) {
      return false;
    }

    value = (value as Record<string, unknown>)[key];
  }

  return true;
}

/** A copy of plain objects and arrays; anything else kept as it is. */
export function cloneValue<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(cloneValue) as T;
  }

  if (
    value !== null &&
    typeof value === 'object' &&
    Object.getPrototypeOf(value) === Object.prototype
  ) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, cloneValue(item)]),
    ) as T;
  }

  return value;
}

export function isEmpty(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '') ||
    (Array.isArray(value) && value.length === 0)
  );
}

/** The first rule that fails, as its message; `undefined` when all pass. */
export async function runRules(
  rules: FormRule[],
  value: unknown,
  model: Record<string, unknown>,
  labels: FormLabels,
  label: string | undefined,
): Promise<string | undefined> {
  for (const rule of rules) {
    const message = await runRule(rule, value, model, labels, label);

    if (message) {
      return message;
    }
  }

  return undefined;
}

async function runRule(
  rule: FormRule,
  value: unknown,
  model: Record<string, unknown>,
  labels: FormLabels,
  label: string | undefined,
): Promise<string | undefined> {
  const empty = isEmpty(value);

  if (rule.required && empty) {
    return rule.message ?? labels.required(label);
  }

  if (!empty) {
    const bound = boundMessage(rule, value, labels);

    if (bound) {
      return bound;
    }

    if (
      rule.pattern &&
      typeof value === 'string' &&
      !matches(rule.pattern, value)
    ) {
      return rule.message ?? labels.pattern;
    }
  }

  if (!rule.validator) {
    return undefined;
  }

  let result;

  try {
    result = await rule.validator(value, model);
  } catch (error) {
    // A check that broke (the server is down) is no word for the user:
    // the field fails with the rule's message, the error goes to the
    // console for the developer.
    warn(
      'CForm: a validator threw; the field shows its rule’s message.',
      error,
    );

    return rule.message ?? labels.invalid;
  }

  if (typeof result === 'string' && result !== '') {
    return result;
  }

  return result === false ? (rule.message ?? labels.invalid) : undefined;
}

// A global or sticky pattern keeps its place between calls: start over.
function matches(pattern: RegExp, value: string): boolean {
  pattern.lastIndex = 0;

  return pattern.test(value);
}

function boundMessage(
  rule: FormRule,
  value: unknown,
  labels: FormLabels,
): string | undefined {
  const { min, max } = rule;

  if (min === undefined && max === undefined) {
    return undefined;
  }

  if (typeof value === 'number') {
    if (min !== undefined && value < min) {
      return rule.message ?? labels.minValue(min);
    }

    if (max !== undefined && value > max) {
      return rule.message ?? labels.maxValue(max);
    }

    return undefined;
  }

  const items = Array.isArray(value);
  const length = items
    ? value.length
    : typeof value === 'string'
      ? [...value].length
      : undefined;

  if (length === undefined) {
    return undefined;
  }

  if (min !== undefined && length < min) {
    return rule.message ?? (items ? labels.minItems : labels.minLength)(min);
  }

  if (max !== undefined && length > max) {
    return rule.message ?? (items ? labels.maxItems : labels.maxLength)(max);
  }

  return undefined;
}
