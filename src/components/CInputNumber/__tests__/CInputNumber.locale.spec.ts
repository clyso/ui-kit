import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { h } from 'vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import CInputNumber from '../CInputNumber.vue';

const words = extendLocale(en, {
  common: { clear: 'Empty the field' },
  inputNumber: { decrease: 'One less', increase: 'One more' },
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('CInputNumber in a locale', () => {
  it('names its buttons from the locale', () => {
    const wrapper = mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(CInputNumber, { modelValue: 5, clearable: true }),
        ),
      { attachTo: document.body },
    );
    const minus = wrapper.get('.c-input-number__step');

    expect(minus.attributes('aria-label')).toBe('One less');
    expect(minus.attributes('title')).toBe('One less (↓)');
    expect(wrapper.find('button[aria-label="One more"]').exists()).toBe(true);
    expect(wrapper.find('button[aria-label="Empty the field"]').exists()).toBe(
      true,
    );
  });
});
