import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import CInput from '../CInput.vue';

const label = { label: 'Endpoint' };

describe('CInput', () => {
  it('is a two-way bound text input', async () => {
    const wrapper = mount(CInput, { props: label });

    await wrapper.find('input').setValue('chorus.yaml');

    // defineModel emits; props only change if a parent writes them back.
    expect(wrapper.emitted('update:modelValue')).toEqual([['chorus.yaml']]);
  });

  it('works standalone with a label', () => {
    const wrapper = mount(CInput, { props: label });

    expect(wrapper.find('input').attributes('aria-label')).toBe('Endpoint');
    expect(wrapper.find('input').attributes('aria-invalid')).toBeUndefined();
  });

  it('warns when it has no accessible name at all', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    mount(CInput);

    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('accessible name'),
    );

    warn.mockRestore();
  });

  it('can be marked invalid on its own, outside a field', () => {
    const wrapper = mount(CInput, { props: { ...label, invalid: true } });

    expect(wrapper.find('input').attributes('aria-invalid')).toBe('true');
    expect(wrapper.classes()).toContain('c-input--invalid');
  });

  it('passes through the native type', () => {
    const wrapper = mount(CInput, {
      props: { ...label, type: 'password' },
    });

    expect(wrapper.find('input').attributes('type')).toBe('password');
  });

  it('puts stray attributes on the field, not on the border wrapper', () => {
    const wrapper = mount(CInput, {
      props: label,
      attrs: { autocomplete: 'off', maxlength: '12' },
    });

    expect(wrapper.find('input').attributes('autocomplete')).toBe('off');
    expect(wrapper.attributes('autocomplete')).toBeUndefined();
  });

  it('renders no affix when no slot is given', () => {
    const wrapper = mount(CInput, { props: label });

    expect(wrapper.find('.c-input__affix').exists()).toBe(false);
  });

  it('keeps the prefix out of the pointer path', () => {
    const wrapper = mount(CInput, {
      props: label,
      slots: { prefix: '<svg />' },
    });
    const prefix = wrapper.find('.c-input__affix--prefix');

    expect(prefix.exists()).toBe(true);
    expect(prefix.attributes('aria-hidden')).toBe('true');
    expect(prefix.element.tagName).toBe('SPAN');
  });

  it('leaves the suffix inert when no label is given', () => {
    const wrapper = mount(CInput, { props: label, slots: { suffix: 'GB' } });

    // Correct for a unit: a unit is readable text, not a control.
    expect(wrapper.find('.c-input__affix--suffix').element.tagName).toBe(
      'SPAN',
    );
    expect(wrapper.find('button').exists()).toBe(false);
  });

  it('turns the suffix into a real button once a label is given', () => {
    const wrapper = mount(CInput, {
      props: { ...label, suffixLabel: 'Show secret' },
      slots: { suffix: '<svg />' },
    });
    const button = wrapper.find('.c-input__affix--suffix');

    expect(button.element.tagName).toBe('BUTTON');
    expect(button.attributes('type')).toBe('button');
    expect(button.attributes('aria-label')).toBe('Show secret');
  });

  it('emits suffix-click', async () => {
    const wrapper = mount(CInput, {
      props: { ...label, suffixLabel: 'Clear' },
      slots: { suffix: '<svg />' },
    });

    await wrapper.find('button').trigger('click');

    expect(wrapper.emitted('suffix-click')).toHaveLength(1);
  });

  it('does not emit when the suffix is disabled', async () => {
    const wrapper = mount(CInput, {
      props: { ...label, suffixLabel: 'Clear', suffixDisabled: true },
      slots: { suffix: '<svg />' },
    });

    await wrapper.find('button').trigger('click');

    expect(wrapper.emitted('suffix-click')).toBeUndefined();
  });

  it('disables the suffix button along with the input', () => {
    const wrapper = mount(CInput, {
      props: { ...label, suffixLabel: 'Clear', disabled: true },
      slots: { suffix: '<svg />' },
    });

    expect(wrapper.find('button').attributes('disabled')).toBeDefined();
  });
});
