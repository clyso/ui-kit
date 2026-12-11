// Turns the current control state back into the markup a consumer would write.
// Only values that differ from the default appear, so the snippet reads like
// something a person would type rather than a dump of every prop.
import { isDefault, parseDefault, type PropMeta } from './api';

// A prop as a template writes it, and as the demos do: `rowKey` is
// `row-key`, `ariaLabel` is `aria-label`.
function attributeName(prop: string): string {
  return prop.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

function attribute(prop: PropMeta, value: unknown): string | null {
  const name = attributeName(prop.name);

  if (value === undefined || value === '') {
    return null;
  }

  if (value === null) {
    return `:${name}="null"`;
  }

  if (typeof value === 'boolean') {
    return value ? name : `:${name}="false"`;
  }

  if (typeof value === 'number') {
    return `:${name}="${value}"`;
  }

  if (typeof value === 'object' && value !== null) {
    return `:${name}="${literal(value, 1)}"`;
  }

  return `${name}="${String(value)}"`;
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
  /**
   * Two-way props (the component emits `update:<name>`): written as
   * `v-model` bound to a variable, never as a value that would not change.
   */
  models?: string[];
  /** Models written even at their default, where the code would not say how the component opens without them (`show`). */
  shownModels?: string[];
  /**
   * The body of `<script setup>` that defines the named data, so the code
   * says where each name comes from. With it, every named prop is written.
   */
  script?: string;
  /** Listeners written after the props: `{ submit: 'save' }` is `@submit="save"`. */
  events?: Record<string, string>;
  /** Markup the code shows after the component: the list it feeds. */
  after?: string;
  /** An element the code shows the component inside: `<CField label="Files">`. */
  wrap?: string;
}

/**
 * A two-way prop the component keeps itself while it is not bound (declared
 * default `undefined`, none given): the picker that sets the page's theme.
 */
export function isUnbound(prop: PropMeta, value: unknown): boolean {
  return value === undefined && parseDefault(prop.default) === undefined;
}

// The variable a `v-model` is bound to: `checked` for a box's yes or no,
// `value` for any other model, the prop's own name for the rest.
function modelVariable(prop: PropMeta): string {
  if (prop.name !== 'modelValue') {
    return prop.name;
  }

  return prop.type === 'boolean' ? 'checked' : 'value';
}

function vModel(prop: PropMeta, variable: string): string {
  return prop.name === 'modelValue'
    ? `v-model="${variable}"`
    : `v-model:${attributeName(prop.name)}="${variable}"`;
}

export function buildSnippet({
  name,
  props,
  state,
  children,
  slots = [],
  slotText = {},
  names = {},
  models = [],
  shownModels = [],
  script,
  events = {},
  after,
  wrap,
}: SnippetInput): string {
  // Each bound model's variable and the value it holds now: written as a
  // `ref` over the markup, so the code says what the playground shows.
  const refs: string[] = [];

  const attributes = props
    .map((prop) => {
      const value = state[prop.name];

      // The model is the component's value: bound even while it is empty.
      if (models.includes(prop.name)) {
        const shown =
          !isUnbound(prop, value) &&
          (prop.name === 'modelValue' ||
            shownModels.includes(prop.name) ||
            !isDefault(value, prop.default));

        if (!shown) {
          return null;
        }

        const variable = names[prop.name] ?? modelVariable(prop);

        // A variable the demo's own script declares is not declared again.
        const declared = new RegExp(`\\b(const|let) ${variable}\\b`).test(
          script ?? '',
        );

        if (!(prop.name in names) && !declared) {
          refs.push(
            `const ${variable} = ref(${value === undefined ? '' : literal(value, 1)});`,
          );
        }

        return vModel(prop, variable);
      }

      const named = prop.name in names;

      if (isDefault(value, prop.default) && !(named && script)) {
        return null;
      }

      return named
        ? `:${attributeName(prop.name)}="${names[prop.name]}"`
        : attribute(prop, value);
    })
    .filter((attr): attr is string => attr !== null)
    .concat(
      Object.entries(events).map(
        ([event, handler]) => `@${event}="${handler}"`,
      ),
    );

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

  const own = !inner.length
    ? attributes.length > 1
      ? `<${name}\n  ${attributes.join('\n  ')}\n/>`
      : `<${name}${attributes.length ? ` ${attributes[0]}` : ''} />`
    : `${open}\n${inner.join('\n')}\n</${name}>`;
  const tag = wrap?.match(/^<([\w-]+)/)?.[1];
  const wrapped =
    wrap && tag ? `${wrap}\n${own.replace(/^/gm, '  ')}\n</${tag}>` : own;
  const markup = after ? `${wrapped}\n${after.trim()}` : wrapped;

  if (!refs.length && !script) {
    return markup;
  }

  const head = [
    '<script setup lang="ts">',
    ...(script ? [script.trim().replace(/^(?=.)/gm, '  ')] : []),
    ...(refs.length
      ? [
          ...(script ? [''] : []),
          ...(/import \{[^}]*\bref\b[^}]*\} from 'vue'/.test(script ?? '')
            ? []
            : ["  import { ref } from 'vue';", '']),
          ...refs.map((line) => `  ${line}`),
        ]
      : []),
    '</script>',
    '',
  ].join('\n');

  return `${head}\n<template>\n${markup.replace(/^/gm, '  ')}\n</template>`;
}

/** A single-file component as a reader wants it: the script and the markup. */
export function sourceCode(sfc: string): string {
  return sfc
    .replace(/\n*<style[\s\S]*?<\/style>\n*/g, '\n')
    .replace(/from '(\.\.\/)+src'/g, "from '@clyso/ui-kit'")
    .trim();
}
