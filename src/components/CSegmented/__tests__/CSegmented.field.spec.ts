import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import CField from '../../CField/CField.vue';
import CSegmented from '../CSegmented.vue';

describe('CSegmented in a CField', () => {
  it('is invalid and required as the field says', () => {
    const wrapper = mount(CField, {
      props: { label: 'Range', error: 'Pick a range', required: true },
      slots: {
        default: () =>
          h(CSegmented, {
            modelValue: '1h',
            options: [
              { value: '1h', label: '1 h' },
              { value: '24h', label: '24 h' },
            ],
          }),
      },
    });
    const group = wrapper.find('[role="radiogroup"]');

    expect(group.attributes('aria-invalid')).toBe('true');
    expect(group.attributes('aria-required')).toBe('true');
  });
});
