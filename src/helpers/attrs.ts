import type { InputHTMLAttributes } from 'vue';

/**
 * Vue's `InputHTMLAttributes`, with `autocomplete` a plain string: Vue's own
 * type lists every autofill token, a union too large for `withDefaults` to
 * infer the defaults of the props that extend it (TS2590).
 */
export interface InputAttributes extends Omit<
  InputHTMLAttributes,
  'autocomplete'
> {
  /** The browser's autofill hint: `off`, `email`, `current-password`… */
  autocomplete?: string;
}

/**
 * A component's attributes without `class` and `style`: what goes on its
 * control (the input, the button) while the class and the style stay on its
 * outer box. Attributes are not reactive: call it in the template.
 */
export function controlAttrs(
  attrs: Record<string, unknown>,
): Record<string, unknown> {
  const { class: _class, style: _style, ...rest } = attrs;

  return rest;
}
