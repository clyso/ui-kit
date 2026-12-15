import { flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { describe, expect, it, vi } from 'vitest';
import { h } from 'vue';
import type { BottomBarItem } from '../../../types/bottom-bar';
import CBottomBar from '../CBottomBar.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

const Empty = { render: () => null };

async function makeRouter(path = '/') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'fleet', component: Empty },
      { path: '/clusters/:id', name: 'cluster', component: Empty },
      { path: '/support', name: 'support', component: Empty },
      { path: '/support/:id', component: Empty },
    ],
  });

  await router.push(path);
  await router.isReady();

  return router;
}

const items: BottomBarItem[] = [
  {
    key: 'fleet',
    label: 'Fleet',
    icon: 'fleet',
    to: { name: 'fleet' },
    active: false,
  },
  { key: 'cluster', label: 'Cluster', icon: 'cluster' },
  {
    key: 'support',
    label: 'Support',
    icon: 'headset',
    to: '/support',
    count: 2,
    countLabel: '2 new replies',
  },
  { key: 'ai', label: 'AI', icon: 'bot', count: 3, countColor: 'warning' },
  { key: 'hidden', label: 'Hidden', icon: 'x', hidden: true },
];

function item(wrapper: ReturnType<typeof mount>, label: string) {
  const found = wrapper
    .findAll('.c-bottom-bar__item')
    .find((node) => node.text().startsWith(label));

  if (!found) {
    throw new Error(`no item ${label}`);
  }

  return found;
}

describe('CBottomBar', () => {
  it('is a named navigation landmark, leaving hidden items out', async () => {
    const wrapper = mount(CBottomBar, {
      props: { items, ariaLabel: 'Shortcuts' },
      global: { plugins: [await makeRouter()] },
    });

    expect(wrapper.find('nav').attributes('aria-label')).toBe('Shortcuts');
    expect(wrapper.findAll('.c-bottom-bar__item')).toHaveLength(4);
    expect(wrapper.text()).not.toContain('Hidden');
  });

  it('lays out one column per item', async () => {
    const wrapper = mount(CBottomBar, {
      props: { items },
      global: { plugins: [await makeRouter()] },
    });

    expect(wrapper.find('nav').attributes('style')).toContain('--_count: 4');
  });

  it('links a page by path or route name, lit on that page and below', async () => {
    const wrapper = mount(CBottomBar, {
      props: { items },
      global: { plugins: [await makeRouter('/support/12')] },
    });
    const support = item(wrapper, 'Support');

    expect(support.element.tagName).toBe('A');
    expect(support.attributes('href')).toBe('/support');
    expect(support.attributes('aria-current')).toBe('page');
    expect(support.classes()).toContain('c-bottom-bar__item--active');
  });

  it('lights an exact home item only on its own page', async () => {
    const home: BottomBarItem[] = [
      { key: 'fleet', label: 'Fleet', icon: 'fleet', to: '/', match: 'exact' },
    ];
    const elsewhere = mount(CBottomBar, {
      props: { items: home },
      global: { plugins: [await makeRouter('/support')] },
    });
    const there = mount(CBottomBar, {
      props: { items: home },
      global: { plugins: [await makeRouter('/')] },
    });

    expect(item(elsewhere, 'Fleet').attributes('aria-current')).toBeUndefined();
    expect(item(there, 'Fleet').attributes('aria-current')).toBe('page');
  });

  it('lights nothing before the router has made its first navigation', async () => {
    // Mounted as most apps are, without waiting for `router.isReady()`:
    // until the router goes to the history's address, it is on `/`.
    const history = createMemoryHistory();

    history.replace('/support');

    const router = createRouter({
      history,
      routes: [
        { path: '/', component: Empty },
        { path: '/support', component: Empty },
      ],
    });
    const wrapper = mount(CBottomBar, {
      props: {
        items: [
          {
            key: 'fleet',
            label: 'Fleet',
            icon: 'fleet',
            to: '/',
            match: 'exact',
          },
          { key: 'support', label: 'Support', icon: 'headset', to: '/support' },
        ],
      },
      global: { plugins: [router] },
    });

    expect(wrapper.find('[aria-current]').exists()).toBe(false);

    await flushPromises();

    expect(item(wrapper, 'Fleet').attributes('aria-current')).toBeUndefined();
    expect(item(wrapper, 'Support').attributes('aria-current')).toBe('page');
  });

  it('lets the app decide what is lit', async () => {
    const wrapper = mount(CBottomBar, {
      props: { items },
      global: { plugins: [await makeRouter('/')] },
    });

    expect(item(wrapper, 'Fleet').attributes('aria-current')).toBeUndefined();
  });

  it('makes an item with no page a button that emits select', async () => {
    const wrapper = mount(CBottomBar, {
      props: { items },
      global: { plugins: [await makeRouter()] },
    });
    const cluster = item(wrapper, 'Cluster');

    expect(cluster.element.tagName).toBe('BUTTON');

    await cluster.trigger('click');

    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({
      key: 'cluster',
    });
  });

  it('navigates a page item and reports it', async () => {
    const router = await makeRouter('/');
    const wrapper = mount(CBottomBar, {
      props: { items },
      global: { plugins: [router] },
    });

    await item(wrapper, 'Support').trigger('click');
    await flushPromises();

    expect(router.currentRoute.value.path).toBe('/support');
    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({
      key: 'support',
    });
  });

  it('shows a count on the icon, read out by its label, hidden at 0', async () => {
    const wrapper = mount(CBottomBar, {
      props: {
        items: [
          ...items.slice(0, 3),
          { key: 'ai', label: 'AI', icon: 'bot', count: 0 },
        ],
      },
      global: { plugins: [await makeRouter()] },
    });
    const count = item(wrapper, 'Support').find('.c-bottom-bar__count');

    expect(count.classes()).toContain('c-bottom-bar__count--primary');
    expect(count.find('[aria-hidden="true"]').text()).toBe('2');
    expect(count.find('.c-bottom-bar__sr').text()).toBe('2 new replies');
    expect(item(wrapper, 'AI').find('.c-bottom-bar__count').exists()).toBe(
      false,
    );
  });

  it('colours a count that waits on the reader as a warning', async () => {
    const wrapper = mount(CBottomBar, {
      props: { items },
      global: { plugins: [await makeRouter()] },
    });

    expect(
      item(wrapper, 'AI').find('.c-bottom-bar__count').classes(),
    ).toContain('c-bottom-bar__count--warning');
  });

  it('needs no router when no item is a page', () => {
    const wrapper = mount(CBottomBar, {
      props: { items: [{ key: 'ai', label: 'AI', icon: 'bot' }] },
    });

    expect(wrapper.find('button').text()).toContain('AI');
  });
});

describe('CBottomBar without a router', () => {
  it('draws a `to` item as a plain link to its path', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(CBottomBar, { props: { items } });

    expect(item(wrapper, 'Support').element.tagName).toBe('A');
    expect(item(wrapper, 'Support').attributes('href')).toBe('/support');
    expect(warn.mock.calls.flat().join(' ')).toContain('vue-router');

    const support = item(wrapper, 'Support');

    // jsdom cannot follow the link; the bar's own click is what is tested.
    support.element.addEventListener('click', (event) =>
      event.preventDefault(),
    );
    await support.trigger('click');

    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({
      key: 'support',
    });
    warn.mockRestore();
  });

  it('takes its words from a provided locale', async () => {
    const wrapper = mount(CConfigProvider, {
      props: {
        target: 'self',
        locale: extendLocale(en, { bottomBar: { label: 'Places' } }),
      },
      slots: { default: () => h(CBottomBar, { items }) },
      global: { plugins: [await makeRouter()] },
    });

    expect(wrapper.get('nav').attributes('aria-label')).toBe('Places');
  });
});
