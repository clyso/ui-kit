import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetTheme, setTheme } from '../../../composables/useTheme';
import CButton from '../CButton.vue';

describe('CButton', () => {
  afterEach(() => {
    resetTheme();
  });

  it('renders the default slot and is a secondary button', () => {
    const wrapper = mount(CButton, { slots: { default: 'Save' } });

    expect(wrapper.text()).toBe('Save');
    expect(wrapper.classes()).toContain('c-button--secondary');
    expect(wrapper.attributes('type')).toBe('button');
  });

  it('emits click', async () => {
    const wrapper = mount(CButton);

    await wrapper.trigger('click');

    expect(wrapper.emitted('click')).toHaveLength(1);
  });

  it('does not emit click when disabled', async () => {
    const wrapper = mount(CButton, { props: { disabled: true } });

    await wrapper.trigger('click');

    expect(wrapper.emitted('click')).toBeUndefined();
    expect(wrapper.attributes('disabled')).toBeDefined();
  });

  it('does not emit click while loading, and marks itself busy', async () => {
    const wrapper = mount(CButton, { props: { loading: true } });

    await wrapper.trigger('click');

    expect(wrapper.emitted('click')).toBeUndefined();
    expect(wrapper.attributes('aria-busy')).toBe('true');
    expect(wrapper.find('.c-button__spinner').exists()).toBe(true);
  });

  it('keeps the label in the DOM while loading so the width does not shift', () => {
    const wrapper = mount(CButton, {
      props: { loading: true },
      slots: { default: 'Save' },
    });

    expect(wrapper.find('.c-button__label').exists()).toBe(true);
  });

  it('exposes label as the accessible name', () => {
    const wrapper = mount(CButton, {
      props: { iconOnly: true, label: 'Delete' },
      slots: { icon: '<svg />' },
    });

    expect(wrapper.attributes('aria-label')).toBe('Delete');
    expect(wrapper.classes()).toContain('c-button--icon-only');
  });

  it('does not let label override visible text', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const wrapper = mount(CButton, {
      props: { label: 'Something else' },
      slots: { default: 'Save' },
    });

    // Overriding the announced name with text the user cannot see is WCAG 2.5.3.
    expect(wrapper.attributes('aria-label')).toBeUndefined();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('iconOnly'));

    warn.mockRestore();
  });

  it('marks the icon decorative — the label carries the meaning', () => {
    const wrapper = mount(CButton, {
      slots: { icon: '<svg />', default: 'Save' },
    });

    expect(wrapper.find('.c-button__icon').attributes('aria-hidden')).toBe(
      'true',
    );
  });

  it('stretches when block', () => {
    const wrapper = mount(CButton, { props: { block: true } });

    expect(wrapper.classes()).toContain('c-button--block');
  });

  it('warns when iconOnly has no accessible name', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    mount(CButton, { props: { iconOnly: true }, slots: { icon: '<svg />' } });

    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('accessible name'),
    );

    warn.mockRestore();
  });

  it('renders as another element, without native button attributes', () => {
    const wrapper = mount(CButton, {
      props: { as: 'a', disabled: true },
      slots: { default: 'Docs' },
    });

    expect(wrapper.element.tagName).toBe('A');
    expect(wrapper.attributes('type')).toBeUndefined();
    expect(wrapper.attributes('disabled')).toBeUndefined();
    expect(wrapper.attributes('aria-disabled')).toBe('true');
  });

  it('does not emit click on a non-button element when disabled', async () => {
    const wrapper = mount(CButton, { props: { as: 'a', disabled: true } });

    await wrapper.trigger('click');

    expect(wrapper.emitted('click')).toBeUndefined();
  });

  it('adds a non-colour marker to a danger button in high contrast', async () => {
    // High contrast collapses every semantic colour to the same yellow, so
    // colour alone cannot distinguish a destructive action.
    const wrapper = mount(CButton, {
      props: { variant: 'danger' },
      slots: { default: 'Delete' },
    });

    expect(wrapper.find('.c-button__marker').exists()).toBe(false);

    setTheme('hc');
    await wrapper.vm.$nextTick();

    const marker = wrapper.find('.c-button__marker');

    expect(marker.exists()).toBe(true);
    expect(marker.attributes('aria-hidden')).toBe('true');
  });

  it('does not add a second glyph when the danger button already has an icon', async () => {
    const wrapper = mount(CButton, {
      props: { variant: 'danger' },
      slots: { icon: '<svg />', default: 'Delete' },
    });

    setTheme('hc');
    await wrapper.vm.$nextTick();

    expect(wrapper.find('.c-button__icon').exists()).toBe(true);
    expect(wrapper.find('.c-button__marker').exists()).toBe(false);
  });

  it('applies variant and size classes', () => {
    const wrapper = mount(CButton, {
      props: { variant: 'danger', size: 'lg' },
    });

    expect(wrapper.classes()).toContain('c-button--danger');
    expect(wrapper.classes()).toContain('c-button--lg');
  });
});
