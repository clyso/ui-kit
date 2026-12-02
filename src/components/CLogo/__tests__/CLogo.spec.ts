import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import CLogo from '../CLogo.vue';

const RouterLink = defineComponent({
  props: { to: { type: [String, Object], required: true } },
  setup(props, { slots, attrs }) {
    return () =>
      h('a', { ...attrs, href: String(props.to) }, slots.default?.());
  },
});

describe('CLogo', () => {
  it('is the wordmark alone, as an image named CLYSO', () => {
    const wrapper = mount(CLogo);

    expect(wrapper.element.tagName).toBe('SPAN');
    expect(wrapper.attributes('role')).toBe('img');
    expect(wrapper.attributes('aria-label')).toBe('CLYSO');
    expect(wrapper.classes()).toContain('c-logo--clyso-only');
    expect(wrapper.find('.c-logo__rule').exists()).toBe(false);
  });

  it('adds a rule and the product name', () => {
    const wrapper = mount(CLogo, { props: { product: 'CES' } });

    expect(wrapper.find('.c-logo__rule').exists()).toBe(true);
    expect(wrapper.find('.c-logo__product').text()).toBe('CES');
    expect(wrapper.attributes('aria-label')).toBe('CLYSO · CES');
    expect(wrapper.classes()).not.toContain('c-logo--clyso-only');
  });

  it('shows the product alone without the wordmark', () => {
    const wrapper = mount(CLogo, {
      props: { product: 'CES', wordmark: false },
    });

    expect(wrapper.find('.c-logo__clyso').exists()).toBe(false);
    expect(wrapper.find('.c-logo__rule').exists()).toBe(false);
    expect(wrapper.attributes('aria-label')).toBe('CES');
  });

  it('leads home through the router, named by label', () => {
    const wrapper = mount(CLogo, {
      props: { to: '/', ariaLabel: 'CLYSO, fleet overview' },
      global: { components: { RouterLink } },
    });

    expect(wrapper.element.tagName).toBe('A');
    expect(wrapper.attributes('href')).toBe('/');
    expect(wrapper.attributes('aria-label')).toBe('CLYSO, fleet overview');
    expect(wrapper.attributes('role')).toBeUndefined();
  });

  it('leads to an outside address with href', () => {
    const wrapper = mount(CLogo, {
      props: { href: 'https://clyso.com' },
    });

    expect(wrapper.element.tagName).toBe('A');
    expect(wrapper.attributes('href')).toBe('https://clyso.com');
  });

  it('puts the product mark before its name', () => {
    const wrapper = mount(CLogo, {
      props: { product: 'CES' },
      slots: { mark: '<svg class="mark"></svg>' },
    });

    expect(wrapper.find('.c-logo__mark .mark').exists()).toBe(true);
  });
});

describe('CLogo without a router', () => {
  it('draws `to` as a plain link to its path', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(CLogo, { props: { to: '/' } });

    expect(wrapper.element.tagName).toBe('A');
    expect(wrapper.attributes('href')).toBe('/');
    expect(warn.mock.calls.flat().join(' ')).toContain('vue-router');
    warn.mockRestore();
  });
});
