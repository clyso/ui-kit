import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h, nextTick, reactive } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Key } from '../../../types/key';
import type { SidebarGroup } from '../../../types/sidebar';
import CHeader from '../../CHeader/CHeader.vue';
import CLayout from '../../CLayout/CLayout.vue';
import CSidebar from '../CSidebar.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

const Empty = defineComponent({ render: () => null });

async function makeRouter(path = '/clusters'): Promise<Router> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      ...['/', '/clusters', '/servers', '/support'].map((routePath) => ({
        path: routePath,
        component: Empty,
      })),
      { path: '/clusters/:id', name: 'cluster', component: Empty },
    ],
  });

  await router.push(path);
  await router.isReady();

  return router;
}

const groups: SidebarGroup[] = [
  {
    key: 'fleet',
    label: 'Fleet',
    children: [
      {
        key: 'overview',
        label: 'Overview',
        icon: 'home',
        to: '/',
        match: 'exact',
      },
      {
        key: 'clusters',
        label: 'Clusters',
        icon: 'clusters',
        to: '/clusters',
        count: 1220,
      },
      {
        key: 'servers',
        label: 'Servers',
        icon: 'server',
        to: '/servers',
        hidden: true,
      },
      {
        key: 'tasks',
        label: 'Tasks',
        icon: 'clock',
        count: 0,
        countStyle: 'chip',
      },
      {
        key: 'alerts',
        label: 'Alerts',
        icon: 'bell',
        count: 3,
        countStyle: 'chip',
      },
    ],
  },
  {
    key: 'empty',
    label: 'Empty',
    children: [{ key: 'gone', label: 'Gone', hidden: true }],
  },
  {
    key: 'console',
    label: 'Console',
    pinned: true,
    children: [
      {
        key: 'docs',
        label: 'Docs',
        icon: 'file',
        href: 'https://docs.clyso.com',
        external: true,
      },
    ],
  },
];

// Fleet and More fold; Console does not. Cluster 7 links by the route's name.
const folding: SidebarGroup[] = [
  {
    key: 'fleet',
    label: 'Fleet',
    collapsible: true,
    children: [
      { key: 'clusters', label: 'Clusters', icon: 'clusters', to: '/clusters' },
    ],
  },
  {
    key: 'more',
    label: 'More',
    collapsible: true,
    children: [
      { key: 'servers', label: 'Servers', icon: 'server', to: '/servers' },
      {
        key: 'cluster-7',
        label: 'Cluster 7',
        icon: 'cluster',
        to: { name: 'cluster', params: { id: 7 } },
        match: 'exact',
      },
      { key: 'tasks', label: 'Tasks', icon: 'clock' },
    ],
  },
  {
    key: 'console',
    label: 'Console',
    pinned: true,
    children: [
      { key: 'support', label: 'Support', icon: 'headset', to: '/support' },
    ],
  },
];

function row(wrapper: VueWrapper, label: string) {
  const found = wrapper
    .findAll('.c-sidebar-row')
    .find((node) => node.text().startsWith(label));

  if (!found) {
    throw new Error(`no row ${label}`);
  }

  return found;
}

describe('CSidebar', () => {
  afterEach(() => {
    vi.useRealTimers();
    window.innerWidth = 1024;
    document.body.innerHTML = '';
  });

  it('is a named navigation landmark with titled lists', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups, ariaLabel: 'Main navigation' },
      global: { plugins: [router] },
    });

    expect(wrapper.find('nav').attributes('aria-label')).toBe(
      'Main navigation',
    );

    const title = wrapper.find('.c-sidebar__title');

    expect(wrapper.find('ul').attributes('aria-labelledby')).toBe(
      title.attributes('id'),
    );
  });

  it('leaves out hidden rows and groups with nothing to show', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups },
      global: { plugins: [router] },
    });

    expect(wrapper.text()).not.toContain('Servers');
    expect(wrapper.text()).not.toContain('Empty');
    expect(wrapper.findAll('.c-sidebar__group')).toHaveLength(2);
  });

  it('pins a group to the foot', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups },
      global: { plugins: [router] },
    });

    expect(wrapper.findAll('.c-sidebar__group')[1]?.classes()).toContain(
      'c-sidebar__group--pinned',
    );
  });

  it('lights the row of the current route, and a prefix row below it', async () => {
    const router = await makeRouter('/clusters/7');
    const wrapper = mount(CSidebar, {
      props: { groups },
      global: { plugins: [router] },
    });

    expect(row(wrapper, 'Clusters').attributes('aria-current')).toBe('page');
    expect(row(wrapper, 'Clusters').classes()).toContain(
      'c-sidebar-row--active',
    );
    expect(row(wrapper, 'Overview').attributes('aria-current')).toBeUndefined();
  });

  it('matches an exact row only on its own route', async () => {
    const router = await makeRouter('/');
    const wrapper = mount(CSidebar, {
      props: { groups },
      global: { plugins: [router] },
    });

    expect(row(wrapper, 'Overview').attributes('aria-current')).toBe('page');
    expect(row(wrapper, 'Clusters').attributes('aria-current')).toBeUndefined();
  });

  it('marks no row before the router has made its first navigation', async () => {
    // Mounted as most apps are, without waiting for `router.isReady()`:
    // until the router goes to the history's address, it is on `/`.
    const history = createMemoryHistory();

    history.replace('/clusters');

    const router = createRouter({
      history,
      routes: ['/', '/clusters'].map((routePath) => ({
        path: routePath,
        component: Empty,
      })),
    });
    const wrapper = mount(CSidebar, {
      props: { groups },
      global: { plugins: [router] },
    });

    expect(wrapper.find('[aria-current]').exists()).toBe(false);

    await flushPromises();

    expect(row(wrapper, 'Overview').attributes('aria-current')).toBeUndefined();
    expect(row(wrapper, 'Clusters').attributes('aria-current')).toBe('page');
  });

  it('marks the row of the first navigation that succeeds, after one that failed', async () => {
    const history = createMemoryHistory();

    history.replace('/servers');

    const router = createRouter({
      history,
      routes: ['/', '/clusters', '/servers'].map((routePath) => ({
        path: routePath,
        component: Empty,
      })),
    });

    // The first navigation is refused (a guard, a chunk that failed).
    router.beforeEach((to) => to.path !== '/servers');

    const wrapper = mount(CSidebar, {
      props: { groups },
      global: { plugins: [router] },
    });

    await flushPromises();
    await router.push('/clusters');
    await flushPromises();

    expect(row(wrapper, 'Clusters').attributes('aria-current')).toBe('page');
  });

  it('lets the host decide what is active', async () => {
    const router = await makeRouter('/clusters');
    const wrapper = mount(CSidebar, {
      props: {
        groups: [
          {
            key: 'g',
            children: [
              { key: 'a', label: 'A', to: '/clusters', active: false },
              { key: 'b', label: 'B', active: true },
            ],
          },
        ],
      },
      global: { plugins: [router] },
    });

    expect(row(wrapper, 'A').attributes('aria-current')).toBeUndefined();
    expect(row(wrapper, 'B').attributes('aria-current')).toBe('page');
  });

  it('navigates with a to row', async () => {
    const router = await makeRouter('/');
    const wrapper = mount(CSidebar, {
      props: { groups },
      global: { plugins: [router] },
    });

    expect(row(wrapper, 'Clusters').attributes('href')).toBe('/clusters');

    await row(wrapper, 'Clusters').trigger('click');
    await flushPromises();

    expect(router.currentRoute.value.path).toBe('/clusters');
    expect(row(wrapper, 'Clusters').attributes('aria-current')).toBe('page');
    expect(row(wrapper, 'Overview').attributes('aria-current')).toBeUndefined();
    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({
      key: 'clusters',
    });
  });

  it('opens an external row in a new tab', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups },
      global: { plugins: [router] },
    });
    const docs = row(wrapper, 'Docs');

    expect(docs.attributes('href')).toBe('https://docs.clyso.com');
    expect(docs.attributes('target')).toBe('_blank');
    expect(docs.attributes('rel')).toBe('noopener noreferrer');
  });

  it('makes a row with no address a button that only emits select', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups },
      global: { plugins: [router] },
    });
    const alerts = row(wrapper, 'Alerts');

    expect(alerts.element.tagName).toBe('BUTTON');

    await alerts.trigger('click');

    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({
      key: 'alerts',
    });
  });

  it('shows a plain count, and a chip only when it is not zero', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups },
      global: { plugins: [router] },
    });

    expect(row(wrapper, 'Clusters').find('.c-sidebar-row__count').text()).toBe(
      (1220).toLocaleString(),
    );
    expect(row(wrapper, 'Tasks').find('.c-sidebar-row__count').exists()).toBe(
      false,
    );
    expect(
      row(wrapper, 'Alerts').find('.c-sidebar-row__count--chip').text(),
    ).toBe('3');
  });

  it('leaves a dot for a chip on the folded rail, the count in the name', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups },
      global: { plugins: [router] },
    });
    const dot = () => row(wrapper, 'Alerts').find('.c-sidebar-row__dot');

    expect(dot().classes()).not.toContain('c-sidebar-row__dot--on');

    await wrapper.setProps({ collapsed: true });

    expect(dot().classes()).toContain('c-sidebar-row__dot--on');
    expect(dot().attributes('aria-hidden')).toBe('true');
    // Faded, not hidden: the browser names the row "Alerts 3".
    const count = row(wrapper, 'Alerts').get('.c-sidebar-row__count');

    expect(count.text()).toBe('3');
    expect(count.attributes('aria-hidden')).toBeUndefined();
    // A plain total, and a chip at zero, leave none.
    expect(row(wrapper, 'Clusters').find('.c-sidebar-row__dot').exists()).toBe(
      false,
    );
    expect(row(wrapper, 'Tasks').find('.c-sidebar-row__dot').exists()).toBe(
      false,
    );
  });

  it('folds and unfolds through v-model:collapsed', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups, collapseText: 'Einklappen', expandText: 'Ausklappen' },
      global: { plugins: [router] },
    });
    const toggle = wrapper.find('.c-sidebar__toggle');

    expect(toggle.attributes('aria-expanded')).toBe('true');
    expect(toggle.text()).toBe('Einklappen');

    await toggle.trigger('click');
    expect(wrapper.emitted('update:collapsed')?.[0]).toEqual([true]);

    await wrapper.setProps({ collapsed: true });

    expect(wrapper.find('nav').classes()).toContain('c-sidebar--folded');
    expect(toggle.attributes('aria-expanded')).toBe('false');
    expect(toggle.text()).toBe('Ausklappen');
    expect(row(wrapper, 'Clusters').attributes('title')).toBe('Clusters');
  });

  it('opens the rail over the page while the pointer or the focus is in it', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups, collapsed: true },
      global: { plugins: [router] },
    });
    const nav = wrapper.find('nav');

    expect(nav.classes()).toContain('c-sidebar--folded');

    await nav.trigger('mouseenter');
    expect(nav.classes()).toContain('c-sidebar--overlay');
    expect(nav.classes()).not.toContain('c-sidebar--folded');

    await nav.trigger('mouseleave');
    expect(nav.classes()).toContain('c-sidebar--folded');

    await nav.trigger('focusin');
    expect(nav.classes()).toContain('c-sidebar--overlay');

    await nav.trigger('focusout');
    expect(nav.classes()).toContain('c-sidebar--folded');
  });

  it('stays open while the pointer or the focus is still in it after the other leaves', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups, collapsed: true },
      global: { plugins: [router] },
    });
    const nav = wrapper.find('nav');

    await nav.trigger('mouseenter');
    await nav.trigger('focusin');
    await nav.trigger('mouseleave');
    expect(nav.classes()).toContain('c-sidebar--overlay');

    await nav.trigger('mouseenter');
    await nav.trigger('focusout', {
      relatedTarget: row(wrapper, 'Tasks').element,
    });
    await nav.trigger('focusout');
    expect(nav.classes()).toContain('c-sidebar--overlay');

    await nav.trigger('mouseleave');
    expect(nav.classes()).toContain('c-sidebar--folded');
  });

  it('stays folded after the fold control, though the pointer and focus are on it', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: {
        groups,
        'onUpdate:collapsed': (value: boolean) =>
          wrapper.setProps({ collapsed: value }),
      },
      global: { plugins: [router] },
    });
    const nav = wrapper.find('nav');

    await nav.trigger('mouseenter');
    await nav.trigger('focusin');
    await wrapper.find('.c-sidebar__toggle').trigger('click');

    expect(nav.classes()).toContain('c-sidebar--folded');
    expect(nav.classes()).not.toContain('c-sidebar--overlay');

    await nav.trigger('mouseleave');
    expect(nav.classes()).toContain('c-sidebar--folded');

    await nav.trigger('mouseenter');
    expect(nav.classes()).toContain('c-sidebar--overlay');
  });

  it('folds back once a row is chosen from the rail', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups, collapsed: true },
      global: { plugins: [router] },
    });
    const nav = wrapper.find('nav');

    // A click leaves the focus on the row: the menu must not stay open
    // over the page once the pointer has gone.
    await nav.trigger('mouseenter');
    await nav.trigger('focusin');
    await row(wrapper, 'Tasks').trigger('click');
    await nav.trigger('mouseleave');

    expect(nav.classes()).toContain('c-sidebar--folded');
    expect(nav.classes()).not.toContain('c-sidebar--overlay');
  });

  it('stays open while its head holds it', async () => {
    const router = await makeRouter();
    let hold: (held: boolean) => void = () => {};
    const wrapper = mount(CSidebar, {
      props: { groups, collapsed: true },
      slots: {
        header: (scope: { hold: (held: boolean) => void }) => {
          hold = scope.hold;

          return h('div', 'scope');
        },
      },
      global: { plugins: [router] },
    });
    const nav = wrapper.find('nav');

    hold(true);
    await nextTick();
    expect(nav.classes()).toContain('c-sidebar--overlay');

    hold(false);
    await nextTick();
    expect(nav.classes()).toContain('c-sidebar--folded');
  });

  it('leaves the fold control out when the app folds it from elsewhere', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups, collapsible: false, collapsed: true },
      global: { plugins: [router] },
    });

    expect(wrapper.find('.c-sidebar__toggle').exists()).toBe(false);
    expect(wrapper.find('nav').classes()).toContain('c-sidebar--folded');
  });

  it('places what the app gives it above and below the groups', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups, collapsed: true },
      slots: {
        header: ({ folded, drawer }: { folded: boolean; drawer: boolean }) =>
          h('div', { class: 'scope' }, `${folded}/${drawer}`),
        footer: ({ folded }: { folded: boolean }) =>
          h('div', { class: 'version' }, `v1 ${folded}`),
      },
      global: { plugins: [router] },
    });

    expect(wrapper.find('.c-sidebar__head .scope').text()).toBe('true/false');
    expect(wrapper.find('.c-sidebar__extra .version').text()).toBe('v1 true');
    expect(wrapper.html().indexOf('version')).toBeLessThan(
      wrapper.html().indexOf('c-sidebar__toggle'),
    );
  });

  it('has no head or foot when the app gives none', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups },
      global: { plugins: [router] },
    });

    expect(wrapper.find('.c-sidebar__head').exists()).toBe(false);
    expect(wrapper.find('.c-sidebar__extra').exists()).toBe(false);
  });

  describe('groups that fold', () => {
    // A parent that binds `v-model:expandedKeys`, as an app does; the other
    // props are changed through `state`.
    function mountFolding(
      props: Record<string, unknown> = {},
      router?: Router,
      { motion = false } = {},
    ) {
      const state = reactive<Record<string, unknown>>({
        groups: folding,
        ...props,
      });
      const wrapper = mount(
        defineComponent({
          setup: () => () =>
            h(CSidebar, {
              ...(state as { groups: SidebarGroup[] }),
              'onUpdate:expandedKeys': (keys: Key[]) => {
                state.expandedKeys = keys;
              },
            }),
        }),
        {
          attachTo: document.body,
          global: {
            plugins: router ? [router] : [],
            // The real transition, to see what slides.
            stubs: motion ? { transition: false } : {},
          },
        },
      );
      const emitted = () =>
        wrapper.findComponent(CSidebar).emitted('update:expandedKeys') ?? [];

      return { wrapper, state, emitted };
    }

    function fold(wrapper: VueWrapper, label: string) {
      const found = wrapper
        .findAll('.c-sidebar__fold')
        .find((node) => node.text() === label);

      if (!found) {
        throw new Error(`no folding heading ${label}`);
      }

      return found;
    }

    function rowLabels(wrapper: VueWrapper): string[] {
      return wrapper
        .findAll('.c-sidebar-row__label')
        .map((node) => node.text());
    }

    it('gives each group safe ids, a key with a space included', () => {
      const { wrapper } = mountFolding({
        groups: [
          {
            key: 'my fleet',
            label: 'My fleet',
            children: [{ key: 'a', label: 'A', icon: 'home' }],
          },
          {
            key: 'my more',
            label: 'My more',
            collapsible: true,
            children: [{ key: 'b', label: 'B', icon: 'home' }],
          },
        ],
      });
      const lists = wrapper.findAll('ul');

      expect(lists).toHaveLength(2);

      for (const list of lists) {
        const labelledBy = list.attributes('aria-labelledby') ?? '';

        expect(labelledBy).not.toMatch(/\s/);
        expect(list.attributes('id')).not.toMatch(/\s/);
        expect(document.getElementById(labelledBy)?.textContent?.trim()).toBe(
          list.element
            .closest('.c-sidebar__group')
            ?.firstElementChild?.textContent?.trim(),
        );
      }

      const heading = fold(wrapper, 'My more');

      expect(
        document.getElementById(heading.attributes('aria-controls')!),
      ).toBe(lists[1]?.element);
    });

    it('turns the heading into a button that folds the rows, all open at first', async () => {
      const { wrapper, emitted } = mountFolding();
      const fleet = fold(wrapper, 'Fleet');

      expect(fleet.element.tagName).toBe('BUTTON');
      expect(fleet.attributes('type')).toBe('button');
      expect(fleet.find('.c-sidebar__chevron').exists()).toBe(true);
      expect(fleet.attributes('aria-expanded')).toBe('true');
      expect(document.getElementById(fleet.attributes('aria-controls')!)).toBe(
        wrapper.find('ul').element,
      );
      expect(rowLabels(wrapper)).toEqual([
        'Clusters',
        'Servers',
        'Cluster 7',
        'Tasks',
        'Support',
      ]);

      await fleet.trigger('click');

      expect(emitted()).toEqual([[['more']]]);
      expect(fleet.attributes('aria-expanded')).toBe('false');
      expect(fleet.attributes('aria-controls')).toBeUndefined();
      expect(rowLabels(wrapper)).not.toContain('Clusters');

      await fleet.trigger('click');

      expect(emitted()[1]).toEqual([['more', 'fleet']]);
      expect(rowLabels(wrapper)).toContain('Clusters');
    });

    it('keeps the open groups itself when unbound', async () => {
      const wrapper = mount(CSidebar, { props: { groups: folding } });
      const more = wrapper.findAll('.c-sidebar__fold')[1]!;

      await more.trigger('click');

      expect(more.attributes('aria-expanded')).toBe('false');
      expect(rowLabels(wrapper)).toEqual(['Clusters', 'Support']);
    });

    it('follows v-model:expandedKeys; a group without collapsible stays open', async () => {
      const { wrapper, state } = mountFolding({ expandedKeys: ['more'] });

      expect(fold(wrapper, 'Fleet').attributes('aria-expanded')).toBe('false');
      expect(fold(wrapper, 'More').attributes('aria-expanded')).toBe('true');
      expect(rowLabels(wrapper)).toEqual([
        'Servers',
        'Cluster 7',
        'Tasks',
        'Support',
      ]);
      expect(wrapper.findAll('.c-sidebar__fold')).toHaveLength(2);

      state.expandedKeys = [];
      await nextTick();

      expect(rowLabels(wrapper)).toEqual(['Support']);
    });

    it('opens the group holding the current page, at the start and on each new page', async () => {
      const router = await makeRouter('/clusters');
      const { wrapper, state, emitted } = mountFolding(
        { expandedKeys: [] },
        router,
      );

      await flushPromises();

      expect(emitted()).toEqual([[['fleet']]]);
      expect(fold(wrapper, 'Fleet').attributes('aria-expanded')).toBe('true');

      // Closed by the reader on that page, it stays closed as the data
      // refreshes.
      await fold(wrapper, 'Fleet').trigger('click');
      state.groups = folding.map((group) => ({ ...group }));
      await nextTick();

      expect(emitted()).toHaveLength(2);
      expect(fold(wrapper, 'Fleet').attributes('aria-expanded')).toBe('false');

      await router.push('/servers');
      await flushPromises();

      expect(emitted().at(-1)).toEqual([['more']]);

      // A route by its name: Cluster 7 in More, and Clusters, by prefix, in
      // Fleet; both closed, both open.
      await fold(wrapper, 'More').trigger('click');
      expect(emitted().at(-1)).toEqual([[]]);

      await router.push('/clusters/7');
      await flushPromises();

      expect(emitted().at(-1)).toEqual([['fleet', 'more']]);
      expect(rowLabels(wrapper)).toContain('Cluster 7');
    });

    it('waits for the first navigation, before which every app is on /', async () => {
      // Mounted as most apps are, without waiting for `router.isReady()`:
      // the router goes to the history's address once installed.
      const history = createMemoryHistory();

      history.replace('/servers');

      const router = createRouter({
        history,
        routes: [
          ...['/', '/servers'].map((routePath) => ({
            path: routePath,
            component: Empty,
          })),
          { path: '/clusters/:id', name: 'cluster', component: Empty },
        ],
      });

      const { emitted } = mountFolding(
        {
          groups: [
            {
              key: 'home',
              label: 'Home',
              collapsible: true,
              children: [
                {
                  key: 'overview',
                  label: 'Overview',
                  icon: 'home',
                  to: '/',
                  match: 'exact',
                },
              ],
            },
            ...folding,
          ],
          expandedKeys: [],
        },
        router,
      );

      await flushPromises();

      expect(emitted()).toEqual([[['more']]]);
    });

    it('opens the group the first load lands in at once, and slides the later ones', async () => {
      const history = createMemoryHistory();

      history.replace('/clusters');

      const router = createRouter({
        history,
        routes: [
          ...['/', '/clusters', '/servers'].map((routePath) => ({
            path: routePath,
            component: Empty,
          })),
          { path: '/clusters/:id', name: 'cluster', component: Empty },
        ],
      });
      const { wrapper } = mountFolding({ expandedKeys: [] }, router, {
        motion: true,
      });
      const block = (label: string) =>
        wrapper
          .findAll('.c-sidebar__group')
          .find((group) => group.text().startsWith(label))
          ?.find('.c-collapse-transition');

      await flushPromises();

      expect(block('Fleet')?.exists()).toBe(true);
      expect(block('Fleet')?.classes()).not.toContain(
        'c-collapse-enter-active',
      );

      await router.push('/servers');
      await nextTick();

      expect(block('More')?.classes()).toContain('c-collapse-enter-active');

      await fold(wrapper, 'Fleet').trigger('click');
      await fold(wrapper, 'Fleet').trigger('click');

      expect(block('Fleet')?.classes()).toContain('c-collapse-enter-active');
    });

    it('opens the group of a row the app marks active', async () => {
      const { wrapper, state, emitted } = mountFolding({ expandedKeys: [] });

      expect(emitted()).toEqual([]);

      state.groups = folding.map((group) =>
        group.key === 'more'
          ? {
              ...group,
              children: group.children.map((item) =>
                item.key === 'tasks' ? { ...item, active: true } : item,
              ),
            }
          : group,
      );
      await nextTick();

      expect(emitted()).toEqual([[['more']]]);
      expect(rowLabels(wrapper)).toContain('Tasks');
    });

    it('shows every row on the rail, the headings plain titles', async () => {
      const { wrapper, state } = mountFolding({
        collapsed: true,
        expandedKeys: [],
      });

      expect(wrapper.find('.c-sidebar__fold').exists()).toBe(false);
      expect(wrapper.find('.c-sidebar__title').element.tagName).toBe('DIV');
      expect(rowLabels(wrapper)).toHaveLength(5);

      // Pointed at, it opens over the page as a rail still.
      await wrapper.find('nav').trigger('mouseenter');

      expect(wrapper.find('nav').classes()).toContain('c-sidebar--overlay');
      expect(wrapper.find('.c-sidebar__fold').exists()).toBe(false);
      expect(rowLabels(wrapper)).toHaveLength(5);

      state.collapsed = false;
      await nextTick();

      expect(wrapper.findAll('.c-sidebar__fold')).toHaveLength(2);
      expect(rowLabels(wrapper)).toEqual(['Support']);
    });

    it('leaves a group with no label open, collapsible or not', () => {
      const { wrapper, emitted } = mountFolding({
        groups: [
          {
            key: 'bare',
            collapsible: true,
            children: [{ key: 'a', label: 'A', icon: 'home', active: true }],
          },
        ],
        expandedKeys: [],
      });

      expect(emitted()).toEqual([]);
      expect(wrapper.find('.c-sidebar__fold').exists()).toBe(false);
      expect(wrapper.find('ul').attributes('aria-labelledby')).toBeUndefined();
      expect(rowLabels(wrapper)).toEqual(['A']);
    });
  });

  describe('on a phone', () => {
    async function mountInLayout(menu: SidebarGroup[] = groups) {
      vi.useFakeTimers();
      window.innerWidth = 400;
      window.dispatchEvent(new Event('resize'));
      await vi.runAllTimersAsync();

      const router = await makeRouter();
      const wrapper = mount(CLayout, {
        attachTo: document.body,
        slots: {
          header: () => h('button', { class: 'menu-button' }, 'Menu'),
          sidebar: () =>
            h(
              CSidebar,
              { groups: menu, closeLabel: 'Hide the menu' },
              { brand: () => 'CLYSO' },
            ),
        },
        global: { plugins: [router] },
      });

      await nextTick();

      return wrapper;
    }

    function layoutContext(wrapper: VueWrapper) {
      // The layout provides it; reach it through the sidebar's setup state.
      return (
        wrapper.findComponent(CSidebar).vm.$ as unknown as {
          setupState: {
            layout: {
              openSidebar: () => void;
              closeSidebar: () => void;
              isSidebarOpen: { value: boolean };
            };
          };
        }
      ).setupState.layout;
    }

    it('is a closed, inert drawer with a close button and no fold control', async () => {
      const wrapper = await mountInLayout();
      const nav = wrapper.find('nav');

      expect(nav.classes()).toContain('c-sidebar--drawer');
      expect(nav.attributes('inert')).toBeDefined();
      expect(wrapper.find('.c-sidebar__close').attributes('aria-label')).toBe(
        'Hide the menu',
      );
      expect(wrapper.find('.c-sidebar__brand').text()).toBe('CLYSO');
      expect(wrapper.find('.c-sidebar__toggle').exists()).toBe(false);
    });

    it('opens, takes focus, and closes on Esc, the scrim or a chosen row', async () => {
      const wrapper = await mountInLayout();
      const layout = layoutContext(wrapper);

      layout.openSidebar();
      await vi.runAllTimersAsync();
      await nextTick();

      const nav = wrapper.find('nav');

      expect(nav.classes()).toContain('c-sidebar--open');
      expect(nav.attributes('inert')).toBeUndefined();
      expect(document.activeElement).toBe(
        wrapper.find('.c-sidebar__close').element,
      );

      const handled = new KeyboardEvent('keydown', {
        key: 'Escape',
        cancelable: true,
      });

      handled.preventDefault();
      document.dispatchEvent(handled);
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', isComposing: true }),
      );
      await nextTick();
      expect(layout.isSidebarOpen.value).toBe(true);

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await nextTick();
      expect(layout.isSidebarOpen.value).toBe(false);

      layout.openSidebar();
      await nextTick();
      await wrapper.find('.c-sidebar__scrim').trigger('click');
      expect(layout.isSidebarOpen.value).toBe(false);

      layout.openSidebar();
      await nextTick();
      await row(wrapper, 'Alerts').trigger('click');
      expect(layout.isSidebarOpen.value).toBe(false);
    });

    it('is a modal dialog while open: Tab stays inside and the page holds still', async () => {
      const wrapper = await mountInLayout();
      const layout = layoutContext(wrapper);
      const nav = wrapper.find('nav');

      layout.openSidebar();
      await nextTick();

      expect(nav.attributes('role')).toBe('dialog');
      expect(nav.attributes('aria-modal')).toBe('true');
      expect(document.documentElement.style.overflow).toBe('hidden');

      const close = wrapper.find('.c-sidebar__close').element as HTMLElement;
      const focusable =
        nav.element.querySelectorAll<HTMLElement>('a[href], button');
      const last = focusable[focusable.length - 1];

      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true }),
      );
      expect(document.activeElement).toBe(last);

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
      expect(document.activeElement).toBe(close);

      layout.closeSidebar();
      await nextTick();

      expect(nav.attributes('role')).toBeUndefined();
      expect(document.documentElement.style.overflow).toBe('');
    });

    it('lets go of the keyboard and keeps the focus in the menu when the window grows past a phone', async () => {
      const wrapper = await mountInLayout();
      const layout = layoutContext(wrapper);
      const remove = vi.spyOn(document, 'removeEventListener');

      layout.openSidebar();
      await nextTick();

      window.innerWidth = 1280;
      window.dispatchEvent(new Event('resize'));
      await vi.runAllTimersAsync();
      await nextTick();

      expect(remove.mock.calls.some(([type]) => type === 'keydown')).toBe(true);
      expect(wrapper.find('nav').element.contains(document.activeElement)).toBe(
        true,
      );
      remove.mockRestore();
    });

    it('folds a group in the drawer, which stays open', async () => {
      const wrapper = await mountInLayout(folding);
      const layout = layoutContext(wrapper);

      layout.openSidebar();
      await nextTick();

      const fold = wrapper.find('.c-sidebar__fold');

      expect(fold.text()).toBe('Fleet');
      expect(fold.attributes('aria-expanded')).toBe('true');

      await fold.trigger('click');

      expect(fold.attributes('aria-expanded')).toBe('false');
      expect(wrapper.text()).not.toContain('Clusters');
      expect(layout.isSidebarOpen.value).toBe(true);
    });
  });
});

describe('CSidebar without a router', () => {
  it('draws a `to` row as a plain link to its path', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(CSidebar, { props: { groups } });
    const overview = row(wrapper, 'Overview');

    expect(overview.element.tagName).toBe('A');
    expect(overview.attributes('href')).toBe('/');
    expect(warn.mock.calls.flat().join(' ')).toContain('vue-router');
    warn.mockRestore();
  });

  it('takes its words, and its counts’ format, from a provided locale', async () => {
    const router = await makeRouter();
    const wrapper = mount(CConfigProvider, {
      props: {
        target: 'self',
        locale: extendLocale(en, {
          code: 'en-IN',
          sidebar: { label: 'Primary', collapse: 'Fold' },
        }),
      },
      slots: {
        default: () =>
          h(CSidebar, {
            groups: [
              {
                key: 'g',
                children: [
                  {
                    key: 'c',
                    label: 'Clusters',
                    to: '/clusters',
                    count: 123456,
                  },
                ],
              },
            ],
          }),
      },
      global: { plugins: [router] },
    });

    expect(wrapper.get('nav').attributes('aria-label')).toBe('Primary');
    expect(wrapper.get('.c-sidebar__toggle').text()).toBe('Fold');
    expect(wrapper.get('.c-sidebar-row__count').text()).toBe('1,23,456');
  });
});

describe('CSidebar hidden whole (collapsedWidth 0)', () => {
  afterEach(() => {
    vi.useRealTimers();
    window.innerWidth = 1024;
    document.body.innerHTML = '';
  });

  it('hides whole, inert and out of the accessibility tree, instead of folding to the rail', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups, collapsed: true, collapsedWidth: 0 },
      global: { plugins: [router] },
    });
    const nav = wrapper.find('nav');

    expect(nav.classes()).toContain('c-sidebar--hidden');
    expect(nav.classes()).not.toContain('c-sidebar--folded');
    expect(nav.attributes('inert')).toBeDefined();

    // Pointing at it does not open a rail over the page.
    await nav.trigger('mouseenter');
    expect(nav.classes()).not.toContain('c-sidebar--overlay');

    await wrapper.setProps({ collapsed: false });
    expect(nav.classes()).not.toContain('c-sidebar--hidden');
    expect(nav.attributes('inert')).toBeUndefined();
  });

  it('has no fold button at its foot; its tab closes it through v-model:collapsed', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups, collapsedWidth: 0 },
      global: { plugins: [router] },
    });

    expect(wrapper.find('.c-sidebar__toggle').exists()).toBe(false);
    await wrapper.find('.c-sidebar__trigger').trigger('click');
    expect(wrapper.emitted('update:collapsed')?.[0]).toEqual([true]);
  });

  it('leaves ⌘B alone with hotkey off, or without collapsedWidth 0', async () => {
    const router = await makeRouter();

    const cases: {
      groups: SidebarGroup[];
      collapsed: boolean;
      collapsedWidth?: 0;
      hotkey?: boolean;
    }[] = [
      { groups, collapsed: true, collapsedWidth: 0, hotkey: false },
      { groups, collapsed: true },
    ];

    for (const props of cases) {
      const wrapper = mount(CSidebar, {
        props,
        global: { plugins: [router] },
      });

      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'b', metaKey: true }),
      );

      expect(wrapper.emitted('update:collapsed')).toBeUndefined();
      wrapper.unmount();
    }
  });

  it('still folds to the rail when collapsedWidth is left out', async () => {
    const router = await makeRouter();
    const wrapper = mount(CSidebar, {
      props: { groups, collapsed: true },
      global: { plugins: [router] },
    });
    const nav = wrapper.find('nav');

    expect(nav.classes()).toContain('c-sidebar--folded');
    expect(nav.classes()).not.toContain('c-sidebar--hidden');
    expect(nav.attributes('inert')).toBeUndefined();
  });

  it('asks for no icons, as it has no rail', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const router = await makeRouter();

    mount(CSidebar, {
      props: {
        groups: [{ key: 'g', children: [{ key: 'a', label: 'A' }] }],
        collapsed: true,
        collapsedWidth: 0,
      },
      global: { plugins: [router] },
    });

    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  describe('in a layout with a header', () => {
    async function mountShell(width = 1280, collapsed = false) {
      vi.useFakeTimers();
      window.innerWidth = width;
      window.dispatchEvent(new Event('resize'));
      await vi.runAllTimersAsync();

      const router = await makeRouter();
      const Shell = defineComponent({
        setup() {
          const state = reactive({ collapsed });

          return () =>
            h(
              CLayout,
              {},
              {
                header: () => h(CHeader),
                sidebar: () =>
                  h(CSidebar, {
                    groups,
                    collapsedWidth: 0,
                    collapsed: state.collapsed,
                    'onUpdate:collapsed': (value: boolean) => {
                      state.collapsed = value;
                    },
                  }),
                default: () => 'page',
              },
            );
        },
      });
      const wrapper = mount(Shell, {
        attachTo: document.body,
        global: { plugins: [router] },
      });

      await nextTick();

      return wrapper;
    }

    it('opens over the page from the tab at its edge, the header showing no menu button', async () => {
      const wrapper = await mountShell(1280, true);
      const nav = wrapper.find('nav');
      const tab = wrapper.find('.c-sidebar__trigger');

      expect(wrapper.find('.c-header__menu').exists()).toBe(false);
      expect(tab.attributes('aria-controls')).toBe(nav.attributes('id'));
      expect(tab.attributes('aria-expanded')).toBe('false');
      expect(tab.attributes('aria-label')).toBe('Open menu');

      await tab.trigger('click');

      expect(nav.classes()).not.toContain('c-sidebar--hidden');
      expect(nav.classes()).toContain('c-sidebar--floating');
      expect(nav.attributes('inert')).toBeUndefined();
      expect(tab.attributes('aria-expanded')).toBe('true');
      expect(tab.attributes('aria-label')).toBe('Close menu');
      // Over the page: the page keeps its full width either way.
      expect(wrapper.find('.c-layout__body').classes()).toContain(
        'c-layout__body--rail-hidden',
      );

      await tab.trigger('click');
      expect(nav.classes()).toContain('c-sidebar--hidden');
      expect(nav.attributes('inert')).toBeDefined();
    });

    it('closes on Esc, on a click outside and on a pick', async () => {
      const wrapper = await mountShell(1280, false);
      const nav = wrapper.find('nav');

      await nav.trigger('keydown', { key: 'Escape' });
      expect(nav.classes()).toContain('c-sidebar--hidden');

      await wrapper.find('.c-sidebar__trigger').trigger('click');
      document.body.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true }),
      );
      await nextTick();
      expect(nav.classes()).toContain('c-sidebar--hidden');

      await wrapper.find('.c-sidebar__trigger').trigger('click');
      nav.element.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true }),
      );
      await nextTick();
      expect(nav.classes()).not.toContain('c-sidebar--hidden');

      await wrapper.find('nav a').trigger('click');
      await nextTick();
      expect(nav.classes()).toContain('c-sidebar--hidden');
    });

    it('opens on ⌘B with the focus on the current row, and closes on Ctrl+B', async () => {
      const wrapper = await mountShell(1280, true);
      const nav = wrapper.find('nav');

      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'b', metaKey: true }),
      );
      await nextTick();
      await nextTick();

      expect(nav.classes()).not.toContain('c-sidebar--hidden');
      expect(document.activeElement?.getAttribute('aria-current')).toBe('page');

      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'b', ctrlKey: true }),
      );
      await nextTick();

      expect(nav.classes()).toContain('c-sidebar--hidden');
    });

    it('gives the focus to its tab when it closes with the focus in it', async () => {
      const wrapper = await mountShell();
      const link = wrapper.find<HTMLAnchorElement>('nav a');

      link.element.focus();
      await link.trigger('keydown', { key: 'Escape' });
      await nextTick();
      await nextTick();

      expect(document.activeElement).toBe(
        wrapper.find('.c-sidebar__trigger').element,
      );
    });

    it('starts hidden, the page taking the full width', async () => {
      const wrapper = await mountShell(1280, true);

      expect(wrapper.find('nav').classes()).toContain('c-sidebar--hidden');
      expect(wrapper.find('.c-layout__body').classes()).toContain(
        'c-layout__body--rail-hidden',
      );
    });

    it('is the same drawer on a phone', async () => {
      const wrapper = await mountShell(400, true);
      const nav = wrapper.find('nav');
      const button = wrapper.find('.c-header__menu');

      expect(nav.classes()).toContain('c-sidebar--drawer');
      expect(nav.classes()).not.toContain('c-sidebar--hidden');
      expect(wrapper.find('.c-sidebar__trigger').exists()).toBe(false);
      expect(button.attributes('aria-label')).toBe('Open menu');

      await button.trigger('click');
      expect(nav.classes()).toContain('c-sidebar--open');
    });
  });
});
