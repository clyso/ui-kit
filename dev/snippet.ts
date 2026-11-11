// Turns the current control state back into the markup a consumer would write.
// Only values that differ from the default appear, so the snippet reads like
// something a person would type rather than a dump of every prop.
import { isDefault, type PropMeta } from './api';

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

  if (typeof value === 'object' && value !== null) {
    return `:${prop.name}="${literal(value, 1)}"`;
  }

  return `${prop.name}="${String(value)}"`;
}

const INDENT = '  ';

/**
 * A JavaScript literal as a person would write it inside a template
 * attribute: single quotes (the attribute is double-quoted), unquoted keys
 * where they can be, an array of objects one item per line.
 */
function literal(value: unknown, depth: number): string {
  if (typeof value === 'string') {
    return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return '[]';
    }

    const items = value.map((item) => literal(item, depth + 1));
    const flat = `[${items.join(', ')}]`;

    if (!value.some((item) => typeof item === 'object' && item !== null)) {
      return flat;
    }

    const pad = INDENT.repeat(depth + 1);

    return `[\n${items.map((item) => `${pad}${item},`).join('\n')}\n${INDENT.repeat(depth)}]`;
  }

  if (typeof value === 'object' && value !== null) {
    const entries = Object.entries(value).filter(([, v]) => v !== undefined);

    if (entries.length === 0) {
      return '{}';
    }

    const body = entries
      .map(([key, v]) => {
        const name = /^[A-Za-z_$][\w$]*$/.test(key) ? key : `'${key}'`;

        return `${name}: ${literal(v, depth + 1)}`;
      })
      .join(', ');

    return `{ ${body} }`;
  }

  return String(value);
}

export interface SnippetInput {
  name: string;
  props: PropMeta[];
  state: Record<string, unknown>;
  /** Default-slot content, if any. */
  children?: string;
  /** Named slots to show as filled, e.g. `['icon']`. */
  slots?: string[];
  /** Named slots filled with text. */
  slotText?: Record<string, string>;
  /** Props written as a name, not their value: `:rows="buckets"`. */
  names?: Record<string, string>;
}

export function buildSnippet({
  name,
  props,
  state,
  children,
  slots = [],
  slotText = {},
  names = {},
}: SnippetInput): string {
  const attributes = props
    .filter((prop) => !isDefault(state[prop.name], prop.default))
    .map((prop) =>
      prop.name in names
        ? `:${prop.name}="${names[prop.name]}"`
        : attribute(prop, state[prop.name]),
    )
    .filter((attr): attr is string => attr !== null);

  const inner = [
    ...slots.map((slot) => `  <template #${slot}><IconStar /></template>`),
    ...Object.entries(slotText).map(
      ([slot, text]) => `  <template #${slot}>${text}</template>`,
    ),
    children ? children.replace(/^/gm, '  ') : '',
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

/** A single-file component as a reader wants it: the script and the markup. */
export function sourceCode(sfc: string): string {
  return sfc
    .replace(/\n*<style[\s\S]*?<\/style>\n*/g, '\n')
    .replace(/from '(\.\.\/)+src'/g, "from '@clyso/ui-kit'")
    .trim();
}
