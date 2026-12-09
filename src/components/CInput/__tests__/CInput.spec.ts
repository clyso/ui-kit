import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { describe, expect, it } from 'vitest';
import CInput from '../CInput.vue';

describe('CInput', () => {
  it('binds its value with v-model', async () => {
    const wrapper = mount(CInput, {
      props: {
        modelValue: 'ceph',
        'onUpdate:modelValue': (v: string) =>
          wrapper.setProps({ modelValue: v }),
      },
    });
    const input = wrapper.find('input');

    expect(input.element.value).toBe('ceph');

    await input.setValue('ceph-prod');

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['ceph-prod']);
  });

  it('passes native attributes to the input itself', () => {
    const wrapper = mount(CInput, {
      attrs: {
        autocomplete: 'username',
        maxlength: '40',
        name: 'user',
        id: 'user',
      },
    });
    const input = wrapper.find('input');

    expect(input.attributes('autocomplete')).toBe('username');
    expect(input.attributes('maxlength')).toBe('40');
    expect(input.attributes('name')).toBe('user');
    expect(input.attributes('id')).toBe('user');
  });

  it('is named by label outside a field', () => {
    const wrapper = mount(CInput, { props: { ariaLabel: 'Filter clusters' } });

    expect(wrapper.find('input').attributes('aria-label')).toBe(
      'Filter clusters',
    );
  });

  it('is invalid on its own when asked', () => {
    const wrapper = mount(CInput, { props: { invalid: true } });

    expect(wrapper.find('input').attributes('aria-invalid')).toBe('true');
    expect(wrapper.classes()).toContain('c-input--invalid');
  });

  it('clears with a named button shown only while there is a value', async () => {
    const wrapper = mount(CInput, {
      props: {
        modelValue: '',
        clearable: true,
        clearLabel: 'Empty the field',
        'onUpdate:modelValue': (v: string) =>
          wrapper.setProps({ modelValue: v }),
      },
      attachTo: document.body,
    });

    // Empty, the button keeps its place, hidden and out of the Tab order,
    // so the field does not widen when a value comes.
    expect(wrapper.find('button').classes()).toContain('c-input__button--idle');
    expect(wrapper.find('button').attributes('aria-hidden')).toBe('true');
    expect(wrapper.find('button').attributes('tabindex')).toBe('-1');

    await wrapper.setProps({ modelValue: 'osd' });

    const clear = wrapper.find('button');

    expect(clear.classes()).not.toContain('c-input__button--idle');
    expect(clear.attributes('aria-hidden')).toBeUndefined();
    expect(clear.attributes('tabindex')).toBeUndefined();
    expect(clear.attributes('aria-label')).toBe('Empty the field');
    expect(clear.attributes('type')).toBe('button');

    await clear.trigger('click');

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['']);
    expect(wrapper.emitted('clear')).toHaveLength(1);
    expect(document.activeElement).toBe(wrapper.find('input').element);
    wrapper.unmount();
  });

  it('offers no clear button when it cannot be edited', () => {
    for (const props of [{ readonly: true }, { disabled: true }]) {
      const wrapper = mount(CInput, {
        props: { modelValue: 'x', clearable: true, ...props },
      });

      expect(wrapper.find('button').attributes('aria-hidden')).toBe('true');
      expect(wrapper.find('button').classes()).toContain(
        'c-input__button--idle',
      );
    }
  });

  it('shows and hides a password with a pressed button', async () => {
    const wrapper = mount(CInput, {
      props: { type: 'password', modelValue: 's3cr3t' },
    });
    const reveal = wrapper.find('button');

    expect(wrapper.find('input').attributes('type')).toBe('password');
    expect(reveal.attributes('aria-label')).toBe('Show password');
    expect(reveal.attributes('aria-pressed')).toBe('false');

    await reveal.trigger('click');

    expect(wrapper.find('input').attributes('type')).toBe('text');
    expect(reveal.attributes('aria-label')).toBe('Hide password');
    expect(reveal.attributes('aria-pressed')).toBe('true');
  });

  it('puts an icon, a prefix and a suffix inside the box', () => {
    const wrapper = mount(CInput, {
      props: { icon: 'search' },
      slots: { prefix: 'https://', suffix: 'GB' },
    });

    expect(wrapper.find('.c-input__affix--start .c-icon').exists()).toBe(true);
    expect(wrapper.text()).toContain('https://');
    expect(wrapper.text()).toContain('GB');
  });

  it('shows a spinner while loading', () => {
    expect(
      mount(CInput, { props: { loading: true } })
        .find('.c-spinner')
        .exists(),
    ).toBe(true);
  });

  it('puts a class on the box and other attributes on the input', () => {
    const wrapper = mount(CInput, {
      attrs: { class: 'toolbar__filter', name: 'cluster' },
    });

    expect(wrapper.classes()).toContain('toolbar__filter');
    expect(wrapper.find('input').classes()).not.toContain('toolbar__filter');
    expect(wrapper.find('input').attributes('name')).toBe('cluster');
  });

  it('puts the suffix before the clear button and actions after it', () => {
    const wrapper = mount(CInput, {
      props: { modelValue: '512', clearable: true },
      slots: { suffix: 'GB', actions: '<button>Copy</button>' },
    });
    const ends = wrapper.findAll('.c-input__affix--end');

    expect(
      ends.map((end) => end.text() || end.attributes('aria-label')),
    ).toEqual(['GB', 'Clear', 'Copy']);
  });

  it('draws the magnifier on a search field by itself', () => {
    const wrapper = mount(CInput, { props: { type: 'search' } });

    expect(wrapper.find('input').attributes('type')).toBe('search');
    expect(wrapper.find('.c-input__affix--start svg').exists()).toBe(true);
  });

  it('shows the spinner in place of the clear button while loading', () => {
    const wrapper = mount(CInput, {
      props: { modelValue: 'mcb-prod', clearable: true, loading: true },
    });

    expect(wrapper.find('.c-spinner').exists()).toBe(true);
    expect(wrapper.find('button[aria-label="Clear"]').exists()).toBe(false);
  });

  it('is readonly and disabled natively', () => {
    expect(
      mount(CInput, { props: { readonly: true } })
        .find('input')
        .attributes('readonly'),
    ).toBeDefined();
    expect(
      mount(CInput, { props: { disabled: true } })
        .find('input')
        .attributes('disabled'),
    ).toBeDefined();
  });

  it('takes the sizes', () => {
    for (const size of ['sm', 'md', 'lg', 'touch'] as const) {
      expect(mount(CInput, { props: { size } }).classes()).toContain(
        `c-input--${size}`,
      );
    }
  });

  it('can be focused and selected from outside', async () => {
    const wrapper = mount(CInput, {
      props: { modelValue: 'abc' },
      attachTo: document.body,
    });

    (wrapper.vm as unknown as { focus: () => void }).focus();
    await nextTick();

    expect(document.activeElement).toBe(wrapper.find('input').element);
    wrapper.unmount();
  });
  it('shows no clear button for a null value', () => {
    const wrapper = mount(CInput, {
      props: { modelValue: null as unknown as string, clearable: true },
    });

    expect(wrapper.find('button').attributes('aria-hidden')).toBe('true');
  });

  it('keeps no place for a clear button it does not have', () => {
    expect(mount(CInput).find('button').exists()).toBe(false);
  });

  it('keeps its own attributes outside a field', () => {
    const input = mount(CInput, {
      attrs: {
        id: 'endpoint',
        required: true,
        'aria-label': 'Endpoint',
        'aria-describedby': 'endpoint-note',
      },
    }).find('input');

    expect(input.attributes('id')).toBe('endpoint');
    expect(input.attributes('required')).toBeDefined();
    expect(input.attributes('aria-label')).toBe('Endpoint');
    expect(input.attributes('aria-describedby')).toBe('endpoint-note');
  });

  it('sends the value once a composition ends', async () => {
    const wrapper = mount(CInput);
    const input = wrapper.find('input');

    await input.trigger('compositionstart');
    input.element.value = 'po';
    await input.trigger('input');

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();

    input.element.value = 'pool';
    await input.trigger('compositionend');

    expect(wrapper.emitted('update:modelValue')).toEqual([['pool']]);
  });

  it('leaves a word being composed in the field when it is drawn again meanwhile', async () => {
    const wrapper = mount(CInput, { props: { modelValue: 'ab' } });
    const input = wrapper.find('input');

    await input.trigger('compositionstart');
    input.element.value = 'abc';
    await input.trigger('input');
    // Anything that draws the input again while the word is composed.
    await wrapper.setProps({ placeholder: 'Pool' });

    expect(input.element.value).toBe('abc');

    input.element.value = 'abcd';
    await input.trigger('compositionend');

    expect(wrapper.emitted('update:modelValue')).toEqual([['abcd']]);
  });

  it('passes email, url and tel to the field, for a phone’s keyboard', () => {
    for (const type of ['email', 'url', 'tel'] as const) {
      const wrapper = mount(CInput, { props: { type, ariaLabel: 'Contact' } });

      expect(wrapper.get('input').attributes('type')).toBe(type);
    }
  });
});
