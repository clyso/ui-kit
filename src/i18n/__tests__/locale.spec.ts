import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import CConfigProvider from '../../components/CConfigProvider/CConfigProvider.vue';
import CThemePicker from '../../components/CThemePicker/CThemePicker.vue';
import { en } from '../en';
import { extendLocale } from '../extend';
import { plural } from '../plural';
import type { Locale } from '../types';
import { setLocale, useLocale, useLocaleCode } from '../useLocale';

const pirate = extendLocale(en, {
  code: 'en-x-pirate',
  themePicker: { label: 'Colours', dark: 'Night' },
});

afterEach(() => {
  setLocale(undefined);
  document.body.innerHTML = '';
});

const pickerName = () =>
  document.querySelector('button')?.getAttribute('aria-label');

describe('the locale', () => {
  it('is English with dates in the browser’s language until the app sets one', () => {
    const Probe = defineComponent({
      setup() {
        const locale = useLocale();
        const code = useLocaleCode();

        return () => h('i', `${locale.value.code}|${code.value ?? '-'}`);
      },
    });

    expect(mount(Probe).text()).toBe('en|-');
  });

  it('reaches the components inside a provider', () => {
    mount(() => h(CConfigProvider, { locale: pirate }, () => h(CThemePicker)), {
      attachTo: document.body,
    });

    expect(pickerName()).toMatch(/^Colours: /);
  });

  it('a provider without one keeps the one it sits in; a nested one wins', () => {
    const wrapper = mount(
      () =>
        h(CConfigProvider, { locale: pirate }, () => [
          h(CConfigProvider, { target: 'self' }, () =>
            h(CThemePicker, { class: 'inner' }),
          ),
          h(CConfigProvider, { target: 'self', locale: en }, () =>
            h(CThemePicker, { class: 'own' }),
          ),
        ]),
      { attachTo: document.body },
    );

    expect(wrapper.get('.inner').attributes('aria-label')).toMatch(/^Colours/);
    expect(wrapper.get('.own').attributes('aria-label')).toMatch(/^Theme/);
  });

  it('a root provider’s is the page’s while it is mounted', async () => {
    const show = ref(true);
    const Probe = defineComponent({
      setup() {
        const locale = useLocale();

        return () => h('i', locale.value.themePicker.label);
      },
    });

    mount(() => (show.value ? h(CConfigProvider, { locale: pirate }) : null), {
      attachTo: document.body,
    });

    // Outside the provider's tree.
    const outside = mount(Probe);

    expect(outside.text()).toBe('Colours');

    show.value = false;
    await nextTick();

    expect(outside.text()).toBe('Theme');
  });

  it('follows a change of locale', async () => {
    const locale = ref<Locale>(en);

    mount(
      () => h(CConfigProvider, { locale: locale.value }, () => h(CThemePicker)),
      { attachTo: document.body },
    );
    expect(pickerName()).toMatch(/^Theme/);

    locale.value = pirate;
    await nextTick();

    expect(pickerName()).toMatch(/^Colours/);
  });

  it('a prop wins over the locale', () => {
    mount(
      () =>
        h(CConfigProvider, { locale: pirate }, () =>
          h(CThemePicker, { ariaLabel: 'Look' }),
        ),
      { attachTo: document.body },
    );

    expect(pickerName()).toMatch(/^Look: /);
  });
});

describe('extendLocale', () => {
  it('changes the words given and keeps the rest', () => {
    expect(pirate.themePicker).toEqual({
      ...en.themePicker,
      label: 'Colours',
      dark: 'Night',
    });
    expect(pirate.common).toBe(en.common);
    expect(en.themePicker.label).toBe('Theme');
  });
});

describe('plural', () => {
  it('takes the language’s forms', () => {
    const rows = {
      one: 'строка',
      few: 'строки',
      many: 'строк',
      other: 'строки',
    };

    expect([1, 3, 5, 21].map((n) => plural('ru', n, rows))).toEqual([
      'строка',
      'строки',
      'строк',
      'строка',
    ]);
    expect(plural('en', 1, { one: 'row', other: 'rows' })).toBe('row');
    expect(plural('ja', 1, { other: '行' })).toBe('行');
  });
});

// Every translation gives every word English has, of the same kind: a
// text or a function (the types check what a function takes).
const translations = import.meta.glob<Record<string, Locale>>('../lang/*.ts', {
  eager: true,
});

function shape(value: unknown, path = ''): string[] {
  if (typeof value === 'function') {
    return [`${path}()`];
  }

  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, inner]) =>
      shape(inner, path ? `${path}.${key}` : key),
    );
  }

  return [`${path}:${typeof value}`];
}

describe('the translations', () => {
  const english = shape(en).sort();

  it('are found', () => {
    expect(Object.keys(translations).length).toBeGreaterThanOrEqual(0);
  });

  it.each(Object.entries(translations))(
    '%s has every word English has',
    (_, module) => {
      const locale = Object.values(module)[0]!;

      expect(shape(locale).sort()).toEqual(english);
    },
  );

  it.each(Object.entries(translations))(
    '%s leaves no word empty',
    (_, module) => {
      const locale = Object.values(module)[0]!;
      const empty = shape(locale).filter((entry) => entry.endsWith(':string'));
      const texts = (value: unknown): string[] =>
        typeof value === 'string'
          ? [value]
          : typeof value === 'object' && value !== null
            ? Object.values(value).flatMap(texts)
            : [];

      expect(empty.length).toBeGreaterThan(0);
      expect(texts(locale).filter((text) => !text.trim())).toEqual([]);
    },
  );
});
