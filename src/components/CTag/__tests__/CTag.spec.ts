import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { STATUS_TYPES } from '../../../types/tag';
import CTag from '../CTag.vue';

describe('CTag', () => {
  it('is neutral by default and shows its text', () => {
    const wrapper = mount(CTag, { slots: { default: 'Paused' } });

    expect(wrapper.classes()).toContain('c-tag--neutral');
    expect(wrapper.text()).toBe('Paused');
  });

  it.each(STATUS_TYPES)('renders type %s', (type) => {
    const wrapper = mount(CTag, { props: { type } });

    expect(wrapper.classes()).toContain(`c-tag--${type}`);
  });

  it('draws a dot only when asked, hidden from screen readers', async () => {
    const wrapper = mount(CTag, { slots: { default: 'Healthy' } });

    expect(wrapper.find('.c-tag__dot').exists()).toBe(false);

    await wrapper.setProps({ dot: true });
    expect(wrapper.get('.c-tag__dot').attributes('aria-hidden')).toBe('true');
  });

  it('puts an icon in place of the dot, never both', () => {
    const wrapper = mount(CTag, { props: { dot: true, icon: 'clock' } });

    expect(wrapper.find('.c-tag__icon').exists()).toBe(true);
    expect(wrapper.find('.c-tag__dot').exists()).toBe(false);
  });

  it('pulses the dot when live, with or without dot', () => {
    const wrapper = mount(CTag, { props: { live: true } });

    expect(wrapper.find('.c-tag__dot--live').exists()).toBe(true);
  });

  it('is not interactive', () => {
    const wrapper = mount(CTag, { slots: { default: 'Healthy' } });

    expect(wrapper.element.tagName).toBe('SPAN');
    expect(wrapper.attributes('tabindex')).toBeUndefined();
    expect(wrapper.attributes('role')).toBeUndefined();
  });

  it('puts the text in a label that can cut it short, the dot outside', () => {
    const wrapper = mount(CTag, {
      props: { dot: true },
      slots: { default: 'Rebalancing' },
    });

    expect(wrapper.get('.c-tag__label').text()).toBe('Rebalancing');
    expect(wrapper.find('.c-tag__label .c-tag__dot').exists()).toBe(false);
  });
});
