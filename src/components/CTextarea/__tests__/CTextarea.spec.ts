import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CTextarea from '../CTextarea.vue';

describe('CTextarea', () => {
  it('binds its value with v-model and shows its rows', async () => {
    const wrapper = mount(CTextarea, { props: { modelValue: 'a', rows: 5 } });
    const textarea = wrapper.find('textarea');

    expect(textarea.element.value).toBe('a');
    expect(textarea.attributes('rows')).toBe('5');

    await textarea.setValue('abc');

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['abc']);
  });

  it('grows with the text when given a most', () => {
    const wrapper = mount(CTextarea, { props: { maxRows: 8 } });

    expect(wrapper.classes()).toContain('c-textarea--grows');
  });

  it('can be dragged taller when it does not grow', () => {
    expect(mount(CTextarea).classes()).not.toContain('c-textarea--grows');
  });

  it('sets code in the code face, without spell check', () => {
    const wrapper = mount(CTextarea, { props: { mono: true } });

    expect(wrapper.classes()).toContain('c-textarea--mono');
    expect(wrapper.attributes('spellcheck')).toBe('false');
  });

  it('passes native attributes on, and is named by label alone', () => {
    const wrapper = mount(CTextarea, {
      props: { label: 'Reply' },
      attrs: { maxlength: '2000', name: 'reply' },
    });

    expect(wrapper.attributes('maxlength')).toBe('2000');
    expect(wrapper.attributes('name')).toBe('reply');
    expect(wrapper.attributes('aria-label')).toBe('Reply');
  });

  it('is readonly, disabled and invalid natively', () => {
    expect(
      mount(CTextarea, { props: { readonly: true } }).attributes('readonly'),
    ).toBeDefined();
    expect(
      mount(CTextarea, { props: { disabled: true } }).attributes('disabled'),
    ).toBeDefined();
    expect(
      mount(CTextarea, { props: { invalid: true } }).attributes('aria-invalid'),
    ).toBe('true');
  });
});
