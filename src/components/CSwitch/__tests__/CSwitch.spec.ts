import { mount } from '@vue/test-utils';
import { h, nextTick } from 'vue';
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
      mount(CSwitch, { props: { ariaLabel: 'Compression' } })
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

  it('refuses a change when readonly, still focusable', async () => {
    const wrapper = mount(CSwitch, {
      props: { modelValue: false, readonly: true },
    });
    const input = wrapper.get('input');

    await input.trigger('click');

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(input.attributes('aria-readonly')).toBe('true');
    expect(input.attributes('disabled')).toBeUndefined();
  });

  it('is disabled natively', () => {
    expect(
      mount(CSwitch, { props: { disabled: true } })
        .find('input')
        .attributes('disabled'),
    ).toBeDefined();
  });
  it('stays drawn as the model when the parent refuses the change', async () => {
    const input = mount(CSwitch, {
      props: { modelValue: false, 'onUpdate:modelValue': () => undefined },
    }).find('input');

    input.element.checked = true;
    await input.trigger('change');
    await nextTick();

    expect(input.element.checked).toBe(false);
  });

  it('keeps its own attributes and puts a class and a style on the label', () => {
    const wrapper = mount(CSwitch, {
      attrs: {
        class: 'wide',
        style: 'margin: 4px',
        id: 'tls',
        required: true,
        'aria-label': 'TLS',
        'aria-describedby': 'tls-note',
      },
    });
    const input = wrapper.find('input');

    expect(wrapper.classes()).toContain('wide');
    expect(wrapper.attributes('style')).toContain('margin');
    expect(input.classes()).not.toContain('wide');
    expect(input.attributes('style')).toBeUndefined();
    expect(input.attributes('id')).toBe('tls');
    expect(input.attributes('required')).toBeDefined();
    expect(input.attributes('aria-label')).toBe('TLS');
    expect(input.attributes('aria-describedby')).toBe('tls-note');
  });

  it('gives a second switch in one field an id of its own', () => {
    const wrapper = mount(CField, {
      props: { label: 'Options' },
      slots: { default: () => [h(CSwitch), h(CSwitch)] },
    });
    const [first, second] = wrapper.findAll('input');

    expect(wrapper.find('label').attributes('for')).toBe(
      first.attributes('id'),
    );
    expect(second.attributes('id')).toBeTruthy();
    expect(second.attributes('id')).not.toBe(first.attributes('id'));
  });
});

describe('CSwitch label', () => {
  it('shows its label beside the switch', () => {
    const wrapper = mount(CSwitch, { props: { label: 'Monitoring' } });

    expect(wrapper.text()).toContain('Monitoring');
  });
});
