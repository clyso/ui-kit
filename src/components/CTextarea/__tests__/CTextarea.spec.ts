import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { describe, expect, it, vi } from 'vitest';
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
      props: { ariaLabel: 'Reply' },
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
  it('keeps its own attributes outside a field', () => {
    const textarea = mount(CTextarea, {
      attrs: {
        id: 'notes',
        required: true,
        'aria-label': 'Notes',
        'aria-describedby': 'notes-note',
      },
    }).find('textarea');

    expect(textarea.attributes('id')).toBe('notes');
    expect(textarea.attributes('required')).toBeDefined();
    expect(textarea.attributes('aria-label')).toBe('Notes');
    expect(textarea.attributes('aria-describedby')).toBe('notes-note');
  });

  it('sends the value once a composition ends', async () => {
    const wrapper = mount(CTextarea);
    const textarea = wrapper.find('textarea');

    await textarea.trigger('compositionstart');
    textarea.element.value = 'po';
    await textarea.trigger('input');

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();

    textarea.element.value = 'pool';
    await textarea.trigger('compositionend');

    expect(wrapper.emitted('update:modelValue')).toEqual([['pool']]);
  });

  it('leaves a word being composed in the field when it is drawn again meanwhile', async () => {
    const wrapper = mount(CTextarea, { props: { modelValue: 'ab' } });
    const textarea = wrapper.find('textarea');

    await textarea.trigger('compositionstart');
    textarea.element.value = 'abc';
    await textarea.trigger('input');
    // Anything that draws the textarea again while the word is composed.
    await wrapper.setProps({ placeholder: 'Notes' });

    expect(textarea.element.value).toBe('abc');

    textarea.element.value = 'abcd';
    await textarea.trigger('compositionend');

    expect(wrapper.emitted('update:modelValue')).toEqual([['abcd']]);
  });

  it('fits again when its box is resized, and scrolls past the most', () => {
    let resized: (() => void) | undefined;

    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: (entries: unknown[]) => void) {
          resized = () => callback([{ contentRect: { width: 320 } }]);
        }

        observe(): void {}

        disconnect(): void {}
      },
    );

    const textarea = mount(CTextarea, { props: { maxRows: 4 } }).find(
      'textarea',
    ).element;

    Object.defineProperty(textarea, 'scrollHeight', { value: 500 });
    resized?.();

    expect(textarea.style.overflowY).toBe('auto');
    vi.unstubAllGlobals();
  });

  it('fits again when it turns invalid', async () => {
    const wrapper = mount(CTextarea, { props: { maxRows: 4 } });
    const textarea = wrapper.find('textarea').element;

    textarea.style.height = '';
    await wrapper.setProps({ invalid: true });
    await nextTick();

    expect(textarea.style.height).not.toBe('');
  });
});
