// Turns the current control state back into the markup a consumer would write.
// Only values that differ from the default appear, so the snippet reads like
// something a person would type rather than a dump of every prop.
import { parseDefault, type PropMeta } from './api';

function attribute(prop: PropMeta, value: unknown): string | null {
  if (value === undefined || value === '') {
    return null;
  }

  if (typeof value === 'boolean') {
    return value ? prop.name : `:${prop.name}="false"`;
  }

  if (typeof value === 'number') {
    return `:${prop.name}="${value}"`;
  }

  return `${prop.name}="${String(value)}"`;
}

export interface SnippetInput {
  name: string;
  props: PropMeta[];
  state: Record<string, unknown>;
  /** Default-slot content, if any. */
  children?: string;
  /** Named slots to show as filled, e.g. `['icon']`. */
  slots?: string[];
}

export function buildSnippet({
  name,
  props,
  state,
  children,
  slots = [],
}: SnippetInput): string {
  const attributes = props
    .filter((prop) => state[prop.name] !== parseDefault(prop.default))
    .map((prop) => attribute(prop, state[prop.name]))
    .filter((attr): attr is string => attr !== null);

  const inner = [
    ...slots.map((slot) => `  <template #${slot}><IconStar /></template>`),
    children ? `  ${children}` : '',
  ].filter(Boolean);

  const open =
    attributes.length > 1
      ? `<${name}\n  ${attributes.join('\n  ')}\n>`
      : `<${name}${attributes.length ? ` ${attributes[0]}` : ''}>`;

  if (!inner.length) {
    return attributes.length > 1
      ? `<${name}\n  ${attributes.join('\n  ')}\n/>`
      : `<${name}${attributes.length ? ` ${attributes[0]}` : ''} />`;
  }

  return `${open}\n${inner.join('\n')}\n</${name}>`;
}
