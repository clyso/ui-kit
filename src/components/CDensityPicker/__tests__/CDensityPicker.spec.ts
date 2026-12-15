import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import CDensityPicker from '../CDensityPicker.vue';

describe('CDensityPicker', () => {
  it('takes its words from a provided locale', () => {
    const wrapper = mount(CConfigProvider, {
      props: {
        target: 'self',
        locale: extendLocale(en, {
          densityPicker: { label: 'Row height', compact: 'Tight' },
        }),
      },
      slots: {
        default: () => h(CDensityPicker, { modelValue: 'compact' }),
      },
      attachTo: document.body,
    });

    expect(wrapper.get('button').attributes('aria-label')).toBe(
      'Row height: Tight',
    );
    wrapper.unmount();
  });
});
