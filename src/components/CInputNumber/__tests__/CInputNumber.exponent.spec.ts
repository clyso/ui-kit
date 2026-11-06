import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CInputNumber from '../CInputNumber.vue';

describe('CInputNumber with numbers in exponent form', () => {
  it('steps a tiny step without rounding it away', async () => {
    const wrapper = mount(CInputNumber, {
      props: { modelValue: 0.0000001, step: 0.0000001 },
    });

    await wrapper.find('input').trigger('keydown', { key: 'ArrowUp' });
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0.0000002]);
  });

  it('shows a huge number in digits it would take back', () => {
    const wrapper = mount(CInputNumber, { props: { modelValue: 1e21 } });

    expect((wrapper.find('input').element as HTMLInputElement).value).toBe(
      '1000000000000000000000',
    );
  });
});
