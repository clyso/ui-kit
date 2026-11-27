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
