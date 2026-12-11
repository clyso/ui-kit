// The playground's demo configs are objects the page hands the component, so
// a renamed prop left in one is passed on and ignored without a word. Every
// key they give a component, and every literal value, must be one it takes
// (dev/api.json); so must the props, models, events and slots their prose
// names in code, and a name it writes alone must not be a retired one
// (scripts/retired-names.json).
import { describe, expect, it } from 'vitest';
import RETIRED from '../../scripts/retired-names.json';
import { API, type PropMeta } from '../api';
import { DEMOS } from '../registry';
import type { ComponentDemo } from '../types';

// Attributes any element takes, which reach the component's root or control.
const PLAIN = new Set([
  'class',
  'style',
  'id',
  'role',
  'title',
  'name',
  'tabindex',
]);
const NATIVE_EVENTS = new Set(['click', 'keydown', 'focus', 'blur', 'input']);

// Code in a demo's prose that is not an API: the syntax a code block colours,
// an address, the `v-model` of the controls inside a form, the `tone` field
// of a terminal's line.
const NOT_API: Record<string, string[]> = {
  CCodeBlock: [':prop', '@event'],
  CAnchor: ['#lifecycle'],
  CForm: ['v-model'],
  CTerminal: ['tone'],
};

const camel = (name: string) =>
  name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

function propsOf(component: string): Map<string, PropMeta> {
  return new Map((API[component]?.props ?? []).map((p) => [p.name, p]));
}

function problemsOf(demo: ComponentDemo): string[] {
  const problems: string[] = [];
  const own = propsOf(demo.name);

  // A demo drawn by a wrapper of the playground's own (a dropdown with its
  // trigger) takes the wrapper's props too.
  const wrapperProps = Object.keys(
    (demo.component as { props?: Record<string, unknown> }).props ?? {},
  );

  function checkProps(
    where: string,
    owner: string,
    values: Record<string, unknown> | undefined,
  ): void {
    const known = propsOf(owner);
    const extra = owner === demo.name ? wrapperProps : [];

    for (const [key, value] of Object.entries(values ?? {})) {
      if (
        PLAIN.has(key) ||
        key.startsWith('aria-') ||
        key.startsWith('data-') ||
        /^on[A-Z]/.test(key) ||
        (!known.has(key) && extra.includes(key))
      ) {
        continue;
      }

      const prop = known.get(key);

      if (!prop) {
        problems.push(`${where}: ${owner} has no prop \`${key}\``);
      } else if (
        typeof value === 'string' &&
        prop.values &&
        !prop.values.includes(value)
      ) {
        problems.push(
          `${where}: ${owner} \`${key}\` takes ${prop.values.join(', ')}, not "${value}"`,
        );
      }
    }
  }

  function checkNames(where: string, names: readonly string[] | undefined) {
    checkProps(
      where,
      demo.name,
      Object.fromEntries((names ?? []).map((name) => [name, undefined])),
    );
  }

  checkProps('playgroundProps', demo.name, demo.playgroundProps);
  checkNames('playgroundNames', Object.keys(demo.playgroundNames ?? {}));
  checkNames('playgroundModels', demo.playgroundModels);
  checkNames('playgroundMultiline', demo.playgroundMultiline);
  checkNames('propOptions', Object.keys(demo.propOptions ?? {}));

  const events = new Set((API[demo.name]?.events ?? []).map((e) => e.name));

  for (const event of Object.keys(demo.playgroundEvents ?? {})) {
    if (
      !events.has(event) &&
      !own.has(`on${event[0].toUpperCase()}${event.slice(1)}`)
    ) {
      problems.push(`playgroundEvents: ${demo.name} has no event \`${event}\``);
    }
  }

  if (demo.control) {
    checkProps('control.props', demo.control.name, demo.control.props);
  }

  const slots = new Set((API[demo.name]?.slots ?? []).map((s) => s.name));
  // A slot named after a column, `cell-<key>`, takes any key.
  const slotFits = (declared: string, slot: string) =>
    new RegExp(`^${declared.replace(/<\w+>/g, '[\\w-]+')}$`).test(slot);

  demo.examples.forEach((example, index) => {
    const at = `example ${index + 1} “${example.title}”`;

    for (const item of example.items) {
      checkProps(at, demo.name, item.props);

      if (demo.control) {
        checkProps(`${at} controlProps`, demo.control.name, item.controlProps);
      }

      for (const slot of [
        ...(item.slots ?? []),
        ...Object.keys(item.slotText ?? {}),
        ...Object.keys(item.slotContent ?? {}),
      ]) {
        if (![...slots].some((declared) => slotFits(declared, slot))) {
          problems.push(`${at}: ${demo.name} has no slot \`#${slot}\``);
        }
      }
    }
  });

  // The prose: what it writes in code as an attribute, a model, an event or
  // a slot must be the API of this component, of its parts or of its control.
  const texts = [
    ['summary', demo.summary],
    ...demo.examples.map((example, index) => [
      `example ${index + 1} “${example.title}”`,
      example.description ?? '',
    ]),
  ];

  for (const [where, text] of texts) {
    // ... or of a kit component the text names: `CField`’s `#label`.
    const owners = [
      demo.name,
      ...(demo.parts ?? []),
      demo.control?.name,
      ...[...text.matchAll(/`(C[A-Z][A-Za-z]+)`/g)].map((m) => m[1]),
    ].filter((name): name is string => !!name && !!API[name]);
    const has = (test: (api: (typeof API)[string]) => boolean) =>
      owners.some((name) => test(API[name]));

    for (const found of text.matchAll(/`([^`]+)`(s?)/g)) {
      const [, code, plural] = found;
      let match: RegExpExecArray | null;

      if (NOT_API[demo.name]?.includes(code)) {
        continue;
      }

      if ((match = /^v-model(?::([\w-]+))?$/.exec(code))) {
        // `v-model`s, any of the component's models.
        if (!match[1] && plural) {
          continue;
        }

        const model = match[1] ? camel(match[1]) : 'modelValue';

        if (!has((api) => api.props.some((p) => p.name === model))) {
          problems.push(`${where}: no \`${code}\` on ${owners.join(', ')}`);
        }
      } else if ((match = /^:?([a-z][\w-]*)(?:="([^"]*)")?$/.exec(code))) {
        // A bare word is any word, unless it is a retired prop name none of
        // these components takes: `progress` for `percentage`. Written with
        // `:` or `=` it is a prop.
        if (!code.startsWith(':') && match[2] === undefined) {
          const use = (RETIRED.props as Record<string, string>)[match[1]];

          if (
            use &&
            !has((api) => api.props.some((p) => p.name === match![1]))
          ) {
            problems.push(`${where}: \`${code}\` is retired → \`${use}\``);
          }

          continue;
        }

        const name = camel(match[1]);
        const value = code.startsWith(':') ? undefined : match[2];
        const fits = has((api) =>
          api.props.some(
            (p) =>
              p.name === name &&
              (value === undefined || !p.values || p.values.includes(value)),
          ),
        );

        if (!fits && !PLAIN.has(name) && !match[1].startsWith('aria-')) {
          problems.push(`${where}: no \`${code}\` on ${owners.join(', ')}`);
        }
      } else if ((match = /^@([a-z][\w:-]*)$/.exec(code))) {
        const event = match[1];
        const handler = `on${camel(event)[0].toUpperCase()}${camel(event).slice(1)}`;

        if (
          !NATIVE_EVENTS.has(event) &&
          !has(
            (api) =>
              api.events.some((e) => e.name === event) ||
              api.props.some((p) => p.name === handler),
          )
        ) {
          problems.push(`${where}: no \`${code}\` on ${owners.join(', ')}`);
        }
      } else if ((match = /^#([a-z][\w-]*)$/.exec(code))) {
        const slot = match[1];

        if (!has((api) => api.slots.some((s) => slotFits(s.name, slot)))) {
          problems.push(`${where}: no \`${code}\` on ${owners.join(', ')}`);
        }
      }
    }
  }

  return problems;
}

describe('playground demos', () => {
  it.each(Object.entries(DEMOS))(
    '%s hands its component only what it takes',
    (_, demo) => {
      expect(problemsOf(demo)).toEqual([]);
    },
  );
});

describe('playground props that follow another', () => {
  it('gives a table a max-height once virtual-scroll is on, so it warns of nothing', () => {
    const shape = DEMOS.CDataTable!.playgroundPropsShape!;
    const props = { ...DEMOS.CDataTable!.playgroundProps, virtualScroll: true };
    const put = shape(props);

    expect(put?.maxHeight).toEqual(expect.any(Number));
    expect(shape({ ...props, virtualScroll: false })).toBeUndefined();
  });

  it.each(
    Object.entries(DEMOS).filter(([, demo]) => demo.playgroundPropsShape),
  )('%s asks for nothing more once its props are put in', (_, demo) => {
    const shape = demo.playgroundPropsShape!;
    // Every switch on: the case most likely to ask for more.
    const on = Object.fromEntries(
      (API[demo.name]?.props ?? [])
        .filter((prop) => prop.type === 'boolean')
        .map((prop) => [prop.name, true]),
    );
    const props = { ...demo.playgroundProps, ...on };

    expect(shape({ ...props, ...shape(props) })).toBeUndefined();
  });
});
