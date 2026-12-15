import { mount } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { h, nextTick, ref } from 'vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import CSelect from '../CSelect.vue';

const words = extendLocale(en, {
  common: { clear: 'Empty the field', loading: 'Fetching' },
  select: {
    noOptions: 'Nothing here yet',
    more: (count: number) => `and ${count} others`,
    remove: (name: string) => `Take out ${name}`,
  },
});

const OPTIONS = [
  { value: 'a', label: 'alpha' },
  { value: 'b', label: 'beta' },
  { value: 'c', label: 'gamma' },
];

beforeAll(() => {
  Element.prototype.scrollIntoView = () => undefined;
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('CSelect in a locale', () => {
  it('takes its words from the locale', async () => {
    const picked = mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(CSelect, {
            options: OPTIONS,
            ariaLabel: 'Letters',
            multiple: true,
            clearable: true,
            maxTagCount: 1,
            modelValue: ['a', 'b', 'c'],
          }),
        ),
      { attachTo: document.body },
    );

    expect(picked.find('button[aria-label="Take out alpha"]').exists()).toBe(
      true,
    );
    expect(picked.get('.c-select__more').text()).toBe('and 2 others');
    expect(picked.find('button[aria-label="Empty the field"]').exists()).toBe(
      true,
    );
    picked.unmount();

    const loading = ref(false);
    const empty = mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(CSelect, {
            options: [],
            ariaLabel: 'Letters',
            loading: loading.value,
          }),
        ),
      { attachTo: document.body },
    );
    const listText = () =>
      document.body.querySelector('.c-select__list')?.textContent;

    await empty
      .get('[role="combobox"]')
      .trigger('keydown', { key: 'ArrowDown' });
    await nextTick();
    expect(listText()).toContain('Nothing here yet');

    loading.value = true;
    await nextTick();
    expect(listText()).toContain('Fetching…');
  });
});
