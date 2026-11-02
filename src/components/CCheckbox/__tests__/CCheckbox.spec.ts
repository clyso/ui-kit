import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { describe, expect, it } from 'vitest';
import CField from '../../CField/CField.vue';
import CCheckbox from '../CCheckbox.vue';

describe('CCheckbox', () => {
  it('is a real checkbox named by its text', () => {
    const wrapper = mount(CCheckbox, { slots: { default: 'Audit logging' } });
    const input = wrapper.find('input');

    expect(input.attributes('type')).toBe('checkbox');
    expect(wrapper.find('label').text()).toBe('Audit logging');
    expect(input.attributes('aria-label')).toBeUndefined();
  });

  it('ticks through v-model', async () => {
    const wrapper = mount(CCheckbox, { props: { modelValue: false } });

    await wrapper.find('input').setValue(true);
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]]);
  });

  it('shows a dash and sets the native state when indeterminate', () => {
    const wrapper = mount(CCheckbox, { props: { indeterminate: true } });

    expect(
      (wrapper.find('input').element as HTMLInputElement).indeterminate,
    ).toBe(true);
    expect(wrapper.find('path').attributes('d')).toBe('M3 6h6');
  });

  it('takes an accessible name when it has no text', () => {
    const input = mount(CCheckbox, {
      props: { label: 'Select mcb-prod' },
    }).find('input');

    expect(input.attributes('aria-label')).toBe('Select mcb-prod');
  });

  it('is disabled natively', () => {
    const wrapper = mount(CCheckbox, { props: { disabled: true } });

    expect(wrapper.find('input').attributes('disabled')).toBeDefined();
    expect(wrapper.classes()).toContain('c-checkbox--disabled');
  });

  it('takes the field error and description', () => {
    const wrapper = mount(CField, {
      props: { error: 'You must confirm before the migration can start.' },
      slots: {
        default: () => h(CCheckbox, null, () => 'I understand'),
      },
    });
    const input = wrapper.find('input');

    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-describedby')).toBe(
      wrapper.find('.c-field__error').attributes('id'),
    );
  });
});
