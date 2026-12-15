import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { h } from 'vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import CInput from '../CInput.vue';

const words = extendLocale(en, {
  common: { clear: 'Empty the field' },
  input: { reveal: 'Let me see it', hide: 'Cover it' },
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('CInput in a locale', () => {
  it('names its buttons from the locale', async () => {
    const wrapper = mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(CInput, {
            type: 'password',
            modelValue: 's3cr3t',
            clearable: true,
          }),
        ),
      { attachTo: document.body },
    );
    const reveal = wrapper.get('button[aria-pressed]');

    expect(wrapper.find('button[aria-label="Empty the field"]').exists()).toBe(
      true,
    );
    expect(reveal.attributes('aria-label')).toBe('Let me see it');

    await reveal.trigger('click');
    expect(reveal.attributes('aria-label')).toBe('Cover it');
  });
});
