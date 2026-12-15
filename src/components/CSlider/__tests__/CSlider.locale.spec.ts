import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { h } from 'vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import CSlider from '../CSlider.vue';

const words = extendLocale(en, {
  slider: { start: 'lowest', end: 'highest' },
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('CSlider in a locale', () => {
  it('names a range’s thumbs from the locale', () => {
    const wrapper = mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(CSlider, { range: true, modelValue: [2, 7], ariaLabel: 'Price' }),
        ),
      { attachTo: document.body },
    );
    const thumbs = wrapper.findAll('[role="slider"]');

    expect(thumbs.map((thumb) => thumb.attributes('aria-label'))).toEqual([
      'Price, lowest',
      'Price, highest',
    ]);
  });
});
