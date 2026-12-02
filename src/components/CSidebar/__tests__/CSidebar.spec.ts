import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h, nextTick } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SidebarGroup } from '../../../types/sidebar';
import CLayout from '../../CLayout/CLayout.vue';
import CSidebar from '../CSidebar.vue';

const Empty = defineComponent({ render: () => null });

async function makeRouter(path = '/clusters'): Promise<Router> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: ['/', '/clusters', '/clusters/:id', '/servers', '/support'].map(
      (routePath) => ({
        path: routePath,
        component: Empty,
      }),
    ),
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

  describe('on a phone', () => {
    async function mountInLayout() {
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
              { groups, closeLabel: 'Hide the menu' },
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
});
