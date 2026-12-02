import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import CCard from '../CCard.vue';

describe('CCard', () => {
  it('is the console strip card by default', () => {
    const wrapper = mount(CCard, { props: { title: 'Recent' } });

    expect(wrapper.classes()).toContain('c-card--strip');
    expect(wrapper.get('.c-card__title').text()).toBe('Recent');
  });

  it('shows only the parts it is given', () => {
    const wrapper = mount(CCard, { slots: { default: 'Payload' } });

    expect(wrapper.find('.c-card__head').exists()).toBe(false);
    expect(wrapper.find('.c-card__description').exists()).toBe(false);
    expect(wrapper.get('.c-card__content').text()).toBe('Payload');
  });

  it('puts the meta beside the title and the extra at the end', () => {
    const wrapper = mount(CCard, {
      props: { title: 'Recent', meta: 'last 24 h' },
      slots: { extra: '<button>View all</button>' },
    });
    const head = wrapper.get('.c-card__head');

    expect(head.get('.c-card__meta').text()).toBe('last 24 h');
    expect(head.get('.c-card__extra button').text()).toBe('View all');
  });

  it('takes the title and description as slots', () => {
    const wrapper = mount(CCard, {
      slots: {
        title: '<span class="own">Production</span>',
        description: 'Replicates to <code>Backup</code>.',
      },
    });

    expect(wrapper.find('.c-card__title .own').exists()).toBe(true);
    expect(wrapper.get('.c-card__description code').text()).toBe('Backup');
  });

  it('runs flush content to the edges', () => {
    const wrapper = mount(CCard, {
      props: { flush: true },
      slots: { default: '<table></table>' },
    });

    expect(wrapper.get('.c-card__content').classes()).toContain(
      'c-card__content--flush',
    );
  });

  it('is the plain card for docs', () => {
    const wrapper = mount(CCard, {
      props: { variant: 'plain', title: 'Production' },
    });

    expect(wrapper.classes()).toContain('c-card--plain');
  });

  it('keeps a card inside another card its own', () => {
    const wrapper = mount(CCard, {
      props: { variant: 'plain', title: 'Outer' },
      slots: {
        default: () => h(CCard, { title: 'Inner' }),
      },
    });
    const inner = wrapper.findAll('.c-card')[1]!;

    expect(inner.classes()).toContain('c-card--strip');
  });
});
