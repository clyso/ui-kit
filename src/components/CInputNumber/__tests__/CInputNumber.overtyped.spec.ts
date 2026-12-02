import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CInputNumber from '../CInputNumber.vue';

describe('CInputNumber over the bound', () => {
  it('steps from what was typed, clamped, not from the last value that went out', async () => {
    const wrapper = mount(CInputNumber, {
      props: {
        modelValue: 8,
        min: 1,
        max: 64,
        'onUpdate:modelValue': (value: number | null) =>
          wrapper.setProps({ modelValue: value }),
      },
    });
    const input = wrapper.find('input');

    await input.trigger('focus');

    for (const text of ['1', '11', '115']) {
      await input.setValue(text);
    }
    expect(wrapper.props('modelValue')).toBe(11);

    await input.trigger('keydown', { key: 'ArrowUp' });

    expect(wrapper.props('modelValue')).toBe(64);
    expect((input.element as HTMLInputElement).value).toBe('64');
  });
});
