import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { describe, expect, it } from 'vitest';
import CField from '../../CField/CField.vue';
import CSwitch from '../CSwitch.vue';

describe('CSwitch', () => {
  it('is a checkbox announced as a switch', () => {
    const input = mount(CSwitch, {
      props: { modelValue: true },
      slots: { default: 'TLS' },
    }).find('input');

    expect(input.attributes('type')).toBe('checkbox');
    expect(input.attributes('role')).toBe('switch');
    expect(input.attributes('aria-checked')).toBe('true');
  });

  it('flips through v-model', async () => {
    const wrapper = mount(CSwitch, { props: { modelValue: false } });

    await wrapper.find('input').setValue(true);
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]]);
  });

  it('takes an accessible name when it has no text', () => {
    expect(
      mount(CSwitch, { props: { label: 'Compression' } })
        .find('input')
        .attributes('aria-label'),
    ).toBe('Compression');
  });

  it('is named by a field label around it', () => {
    const wrapper = mount(CField, {
      props: { label: 'Auto accept' },
      slots: { default: () => h(CSwitch) },
    });

    expect(wrapper.find('label.c-field__label').attributes('for')).toBe(
      wrapper.find('input').attributes('id'),
    );
  });

  it('is disabled natively', () => {
    expect(
      mount(CSwitch, { props: { disabled: true } })
        .find('input')
        .attributes('disabled'),
    ).toBeDefined();
  });
});
