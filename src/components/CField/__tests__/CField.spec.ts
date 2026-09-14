import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CInput from '../../CInput/CInput.vue';
import CField from '../CField.vue';

function mountField(props: Record<string, unknown> = {}) {
  return mount(CField, {
    props,
    slots: { default: CInput },
  });
}

describe('CField', () => {
  it('pairs the label with the control it wraps', () => {
    const wrapper = mountField({ label: 'Cluster name' });
    const forAttr = wrapper.find('label').attributes('for');
    const id = wrapper.find('input').attributes('id');

    expect(forAttr).toBeTruthy();
    expect(forAttr).toBe(id);
  });

  it('generates a unique id per field within one app', () => {
    // Both fields must live in the SAME app: Vue's useId() counter is per app
    // instance, so two separate mounts would each start over at v-0. See the
    // idPrefix note in README.md.
    const wrapper = mount(
      {
        components: { CField, CInput },
        template: `
          <div>
            <CField label="A"><CInput /></CField>
            <CField label="B"><CInput /></CField>
          </div>
        `,
      },
      { global: { stubs: {} } },
    );

    const [a, b] = wrapper.findAll('input').map((i) => i.attributes('id'));

    expect(a).toBeTruthy();
    expect(a).not.toBe(b);
  });

  it('accepts an explicit id', () => {
    const wrapper = mountField({ label: 'A', id: 'endpoint' });

    expect(wrapper.find('input').attributes('id')).toBe('endpoint');
    expect(wrapper.find('label').attributes('for')).toBe('endpoint');
  });

  it('describes the control by its hint', () => {
    const wrapper = mountField({ label: 'A', hint: 'Lowercase only' });
    const messageId = wrapper.find('.c-field__message').attributes('id');

    expect(wrapper.find('input').attributes('aria-describedby')).toBe(
      messageId,
    );
    expect(wrapper.find('.c-field__message').text()).toBe('Lowercase only');
  });

  it('replaces the hint with the error, rather than showing both', () => {
    const wrapper = mountField({
      label: 'A',
      hint: 'Lowercase only',
      error: 'Already taken',
    });

    expect(wrapper.findAll('.c-field__message')).toHaveLength(1);
    expect(wrapper.text()).toContain('Already taken');
    expect(wrapper.text()).not.toContain('Lowercase only');
  });

  it('propagates the error state into the control', () => {
    const wrapper = mountField({ label: 'A', error: 'Already taken' });

    // The wiring is provide/inject, not a descendant CSS selector. The border
    // lives on CInput's wrapper, so the class lands there, not on the field.
    expect(wrapper.find('input').attributes('aria-invalid')).toBe('true');
    expect(wrapper.find('.c-input').classes()).toContain('c-input--invalid');
  });

  it('marks the control required and hides the asterisk from readers', () => {
    const wrapper = mountField({ label: 'A', required: true });

    expect(wrapper.find('input').attributes('aria-required')).toBe('true');
    expect(wrapper.find('.c-field__required').attributes('aria-hidden')).toBe(
      'true',
    );
  });

  it('omits aria-describedby when there is nothing to describe', () => {
    const wrapper = mountField({ label: 'A' });

    expect(
      wrapper.find('input').attributes('aria-describedby'),
    ).toBeUndefined();
    expect(wrapper.find('.c-field__message').exists()).toBe(false);
  });
});
