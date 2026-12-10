import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import CCard from '../CCard.vue';

describe('CCard', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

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

  it('waits for content not shown yet in skeleton lines', () => {
    const wrapper = mount(CCard, {
      props: { title: 'Pools', loading: true },
      slots: { default: '<p class="rows">rbd</p>' },
    });

    expect(wrapper.findComponent({ name: 'CSkeleton' }).exists()).toBe(true);
    expect(wrapper.find('.rows').exists()).toBe(false);
    expect(wrapper.attributes('aria-busy')).toBe('true');
  });

  it('keeps content it has shown through a refresh, under the busy overlay', async () => {
    vi.useFakeTimers();

    const wrapper = mount(CCard, {
      props: { title: 'Pools', flush: true, loading: true },
      slots: {
        default: '<p class="rows">rbd</p>',
        extra: '<button>Refresh</button>',
      },
    });

    // The first answer: the content comes in place of the skeleton.
    await wrapper.setProps({ loading: false });
    expect(wrapper.find('.rows').exists()).toBe(true);

    // A refresh: nothing leaves, the content is busy, the head stays live.
    await wrapper.setProps({ loading: true });

    const content = wrapper.find('.c-loading__content');

    expect(wrapper.findComponent({ name: 'CSkeleton' }).exists()).toBe(false);
    expect(content.find('.rows').exists()).toBe(true);
    expect(content.attributes('aria-busy')).toBe('true');
    expect(wrapper.attributes('aria-busy')).toBeUndefined();
    expect(wrapper.get('.c-card__content').classes()).toContain(
      'c-card__content--flush',
    );

    vi.advanceTimersByTime(200);
    await nextTick();
    expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
    expect(content.attributes('inert')).toBeDefined();
    expect(
      wrapper.get('.c-card__extra button').element.closest('[inert]'),
    ).toBeNull();
  });

  it('keeps content shown from the start through a refresh', async () => {
    vi.useFakeTimers();

    const wrapper = mount(CCard, {
      props: { title: 'Pools' },
      slots: { default: '<p class="rows">rbd</p>' },
    });

    // On screen for a frame: from now on, `loading` is a refresh.
    vi.advanceTimersToNextFrame();
    await wrapper.setProps({ loading: true });

    expect(wrapper.findComponent({ name: 'CSkeleton' }).exists()).toBe(false);
    expect(wrapper.find('.c-loading__content .rows').exists()).toBe(true);
  });

  it('waits in skeleton lines for a fetch started as it mounts', async () => {
    vi.useFakeTimers();

    // `loading` turned on before the first frame: nothing was shown yet.
    const wrapper = mount(CCard, {
      props: { title: 'Pools' },
      slots: { default: '<p class="rows">rbd</p>' },
    });

    await wrapper.setProps({ loading: true });
    vi.advanceTimersToNextFrame();
    await nextTick();

    expect(wrapper.findComponent({ name: 'CSkeleton' }).exists()).toBe(true);
    expect(wrapper.find('.rows').exists()).toBe(false);
    expect(wrapper.attributes('aria-busy')).toBe('true');
  });
});
