import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { h, ref } from 'vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import type { TreeNode } from '../../../types/tree';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import CTreeSelect from '../CTreeSelect.vue';

const words = extendLocale(en, {
  common: { clear: 'Empty the field', loading: 'Fetching' },
  select: {
    noOptions: 'Nothing here yet',
    more: (count: number) => `and ${count} others`,
    remove: (name: string) => `Take out ${name}`,
  },
});

const DATA: TreeNode[] = [
  { key: 'a', label: 'alpha' },
  { key: 'b', label: 'beta' },
  { key: 'c', label: 'gamma' },
];

beforeAll(() => {
  Element.prototype.scrollIntoView = () => undefined;
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('CTreeSelect in a locale', () => {
  it('takes its words from the locale', async () => {
    const picked = mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(CTreeSelect, {
            data: DATA,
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
    expect(picked.get('.c-tree-select__more').text()).toBe('and 2 others');
    expect(picked.find('button[aria-label="Empty the field"]').exists()).toBe(
      true,
    );
    picked.unmount();

    const loading = ref(false);
    const empty = mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(CTreeSelect, {
            data: [],
            ariaLabel: 'Letters',
            loading: loading.value,
          }),
        ),
      { attachTo: document.body },
    );
    const panelText = () =>
      document.body.querySelector('.c-tree-select__panel')?.textContent;

    await empty
      .get('[role="combobox"]')
      .trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    expect(panelText()).toContain('Nothing here yet');

    loading.value = true;
    await flushPromises();
    expect(panelText()).toContain('Fetching…');
  });
});
