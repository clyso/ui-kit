import { mount } from '@vue/test-utils';
import { h, type Component } from 'vue';
import { describe, expect, it } from 'vitest';
import CInput from '../../CInput/CInput.vue';
import CTextarea from '../../CTextarea/CTextarea.vue';
import CField from '../CField.vue';

function field(
  props: Record<string, unknown> = {},
  control: Component = CInput,
) {
  return mount(CField, {
    props: { label: 'Endpoint', ...props },
    slots: { default: () => h(control) },
  });
}

describe('CField', () => {
  it('names its control with a label pointing at it', () => {
    const wrapper = field();
    const label = wrapper.find('label');
    const input = wrapper.find('input');

    expect(label.text()).toBe('Endpoint');
    expect(label.attributes('for')).toBe(input.attributes('id'));
  });

  it('describes the control with its hint', () => {
    const wrapper = field({ hint: 'Host and port' });
    const hint = wrapper.find('.c-field__hint');

    expect(hint.text()).toBe('Host and port');
    expect(wrapper.find('input').attributes('aria-describedby')).toBe(
      hint.attributes('id'),
    );
    expect(wrapper.find('input').attributes('aria-invalid')).toBeUndefined();
  });

  it('puts the error in place of the hint, marks the control invalid and reads it out', () => {
    const wrapper = field({
      hint: 'Host and port',
      error: 'Port must be 1–65535, got 70000',
    });
    const error = wrapper.find('.c-field__error');

    expect(wrapper.classes()).toContain('c-field--error');
    expect(error.text()).toBe('Port must be 1–65535, got 70000');
    expect(wrapper.find('.c-field__messages').attributes('aria-live')).toBe(
      'polite',
    );
    expect(wrapper.find('.c-field__hint').classes()).toContain(
      'c-field__hint--hidden',
    );

    const input = wrapper.find('input');

    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-describedby')).toBe(error.attributes('id'));
  });

  it('takes an error with a link from its slot when error is true', () => {
    const wrapper = mount(CField, {
      props: { label: 'Cluster name', error: true },
      slots: {
        default: () => h(CInput),
        error: () => ['Name is taken. ', h('a', { href: '#' }, 'Open it')],
      },
    });
    const error = wrapper.find('.c-field__error');

    expect(error.text()).toBe('Name is taken. Open it');
    expect(error.find('a').exists()).toBe(true);
    expect(wrapper.find('input').attributes('aria-invalid')).toBe('true');
  });

  it('shows no error slot while the field is valid', () => {
    const wrapper = mount(CField, {
      props: { label: 'Cluster name' },
      slots: { default: () => h(CInput), error: () => 'Name is taken.' },
    });

    expect(wrapper.find('.c-field__error').exists()).toBe(false);
    expect(wrapper.find('input').attributes('aria-invalid')).toBeUndefined();
  });

  it('puts an action at the end of the label line, outside the label', () => {
    const wrapper = mount(CField, {
      props: { label: 'Secret key' },
      slots: {
        default: () => h(CInput),
        'label-end': () => h('button', { type: 'button' }, 'Generate'),
      },
    });

    expect(wrapper.find('label').text()).toBe('Secret key');
    expect(wrapper.find('label button').exists()).toBe(false);
    expect(wrapper.find('.c-field__label-end button').text()).toBe('Generate');
  });

  it('puts a help tip right after the label, outside it, so the name stays the label', () => {
    const wrapper = mount(CField, {
      props: { label: 'Placement groups' },
      slots: {
        default: () => h(CInput),
        'label-after': () => h('button', { type: 'button' }, '?'),
      },
    });
    const head = wrapper.get('.c-field__head').element.children;

    expect(wrapper.find('label').text()).toBe('Placement groups');
    expect(wrapper.find('label button').exists()).toBe(false);
    expect(head[1]?.classList.contains('c-field__label-after')).toBe(true);
  });

  it('keeps the live region in place before an error comes, so it is announced', () => {
    const wrapper = field();

    expect(
      wrapper.find('.c-field__messages[aria-live="polite"]').exists(),
    ).toBe(true);
  });

  it('keeps no room for a message while there is none', () => {
    const wrapper = field();

    expect(wrapper.find('.c-field__message').exists()).toBe(false);
  });

  it('marks a required field with a hidden asterisk and a required control', () => {
    const wrapper = field({ required: true });

    expect(wrapper.find('.c-field__required').attributes('aria-hidden')).toBe(
      'true',
    );
    expect(wrapper.find('input').attributes('required')).toBeDefined();
  });

  it('wires a textarea the same way', () => {
    const wrapper = field({ error: 'Too long' }, CTextarea);
    const textarea = wrapper.find('textarea');

    expect(wrapper.find('label').attributes('for')).toBe(
      textarea.attributes('id'),
    );
    expect(textarea.attributes('aria-invalid')).toBe('true');
  });

  it('takes the id it is given', () => {
    const wrapper = field({ id: 'endpoint' });

    expect(wrapper.find('input').attributes('id')).toBe('endpoint');
    expect(wrapper.find('label').attributes('for')).toBe('endpoint');
  });

  it('takes rich content for the label and the hint', () => {
    const wrapper = mount(CField, {
      slots: {
        default: () => h(CInput),
        label: '<b>Endpoint</b>',
        hint: '<a href="#">Format</a>',
      },
    });

    expect(wrapper.find('label b').text()).toBe('Endpoint');
    expect(wrapper.find('.c-field__hint a').text()).toBe('Format');
  });
  it('leaves a control its own name while it shows no label', () => {
    const wrapper = mount(CField, {
      props: { hint: 'Host and port' },
      slots: { default: () => h(CInput, { ariaLabel: 'Endpoint' }) },
    });

    expect(wrapper.find('input').attributes('aria-label')).toBe('Endpoint');
  });

  it('gives its id to the first control and another to the next', () => {
    const wrapper = mount(CField, {
      props: { label: 'Range' },
      slots: { default: () => [h(CInput), h(CTextarea)] },
    });
    const firstId = wrapper.find('input').attributes('id');
    const secondId = wrapper.find('textarea').attributes('id');

    expect(wrapper.find('label').attributes('for')).toBe(firstId);
    expect(secondId).toBeTruthy();
    expect(secondId).not.toBe(firstId);
  });
});
