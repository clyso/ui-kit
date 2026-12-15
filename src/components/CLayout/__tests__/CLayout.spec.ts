import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useLayout, type LayoutContext } from '../../../composables/useLayout';
import {
  DEFAULT_MOBILE_BREAKPOINT,
  useViewport,
} from '../../../composables/useViewport';
import CLayout from '../CLayout.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

async function resizeTo(width: number): Promise<void> {
  window.innerWidth = width;
  window.dispatchEvent(new Event('resize'));
  await vi.runAllTimersAsync();
  await nextTick();
}

let context: LayoutContext | null = null;

const Probe = defineComponent({
  setup() {
    context = useLayout();

    return () => h('span', 'probe');
  },
});

const slots = {
  header: '<div class="bar">Bar</div>',
  sidebar: '<nav class="menu">Menu</nav>',
  default: '<p class="page">Page</p>',
  footer: '<div class="foot">Foot</div>',
  bottombar: '<div class="bottom">Bottom</div>',
};

describe('CLayout', () => {
  afterEach(async () => {
    vi.useRealTimers();
    context = null;
    window.innerWidth = 1280;
  });

  it('puts every slot in its place', () => {
    window.innerWidth = 1280;
    const wrapper = mount(CLayout, { slots });

    expect(wrapper.find('.c-layout__header .bar').exists()).toBe(true);
    expect(wrapper.find('.c-layout__rail .menu').exists()).toBe(true);
    expect(wrapper.find('main .page').exists()).toBe(true);
    expect(wrapper.find('.c-layout__footer .foot').exists()).toBe(true);
  });

  it('draws no menu column when there is no menu', () => {
    const wrapper = mount(CLayout, { slots: { default: 'Page' } });

    expect(wrapper.find('.c-layout__rail').exists()).toBe(false);
    expect(wrapper.find('.c-layout__header').exists()).toBe(false);
  });

  it('keeps the menu’s gutter only when there is a menu', () => {
    const bare = mount(CLayout, { slots: { default: 'Page' } });
    const withMenu = mount(CLayout, { slots });

    expect(bare.find('.c-layout__body').classes()).toContain(
      'c-layout__body--no-rail',
    );
    expect(withMenu.find('.c-layout__body').classes()).not.toContain(
      'c-layout__body--no-rail',
    );
  });

  it('opens with a skip link to the page', () => {
    const wrapper = mount(CLayout, {
      props: { skipLinkText: 'Zum Inhalt' },
      slots,
    });
    const skip = wrapper.find('a.c-layout__skip');
    const main = wrapper.find('main');

    expect(skip.text()).toBe('Zum Inhalt');
    expect(skip.attributes('href')).toBe(`#${main.attributes('id')}`);
    expect(main.attributes('tabindex')).toBe('-1');
    expect(wrapper.element.firstElementChild).toBe(skip.element);
  });

  it('moves the focus to the page without touching the address', async () => {
    const wrapper = mount(CLayout, { slots, attachTo: document.body });
    const skip = wrapper.find('a.c-layout__skip');
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });

    skip.element.dispatchEvent(event);
    await nextTick();

    // A hash router would read `#v-0` as a route and lose the page.
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(wrapper.find('main').element);
    wrapper.unmount();
  });

  it('switches to the phone layout below the breakpoint', async () => {
    vi.useFakeTimers();
    await resizeTo(1280);
    const wrapper = mount(CLayout, { slots });

    expect(wrapper.classes()).not.toContain('c-layout--mobile');
    expect(wrapper.find('.bottom').exists()).toBe(false);

    await resizeTo(DEFAULT_MOBILE_BREAKPOINT - 1);

    expect(wrapper.classes()).toContain('c-layout--mobile');
    expect(wrapper.find('.c-layout__bottombar .bottom').exists()).toBe(true);
    expect(wrapper.classes()).toContain('c-layout--with-bottombar');
  });

  it('keeps what takes the focus clear of the phone header and bottom bar', async () => {
    vi.useFakeTimers();
    await resizeTo(1280);
    const page = document.documentElement.style;
    const wrapper = mount(CLayout, { slots });

    expect(page.scrollPaddingBottom).toBe('');

    await resizeTo(DEFAULT_MOBILE_BREAKPOINT - 1);

    expect(page.scrollPaddingTop).toMatch(/px$/);
    expect(page.scrollPaddingBottom).toContain('--layout-bottombar-room');

    await resizeTo(1280);

    expect(page.scrollPaddingTop).toBe('');
    expect(page.scrollPaddingBottom).toBe('');

    await resizeTo(DEFAULT_MOBILE_BREAKPOINT - 1);
    wrapper.unmount();

    expect(page.scrollPaddingTop).toBe('');
    expect(page.scrollPaddingBottom).toBe('');
  });

  it('takes its breakpoint from the prop', async () => {
    vi.useFakeTimers();
    await resizeTo(1000);
    const wrapper = mount(CLayout, { props: { breakpoint: 1024 }, slots });

    await nextTick();

    expect(wrapper.classes()).toContain('c-layout--mobile');
  });

  it('keeps the breakpoint of a layout still mounted when another goes', async () => {
    vi.useFakeTimers();
    await resizeTo(1000);
    const outgoing = mount(CLayout, { slots });
    const incoming = mount(CLayout, { props: { breakpoint: 1024 }, slots });

    outgoing.unmount();
    await nextTick();

    expect(incoming.classes()).toContain('c-layout--mobile');
  });

  it('lets what is inside open and close the menu', async () => {
    vi.useFakeTimers();
    await resizeTo(400);
    mount(CLayout, { slots: { header: () => h(Probe) } });

    expect(context?.isMobile.value).toBe(true);
    expect(context?.isSidebarOpen.value).toBe(false);

    context?.openSidebar();
    expect(context?.isSidebarOpen.value).toBe(true);

    context?.toggleSidebar();
    expect(context?.isSidebarOpen.value).toBe(false);

    context?.toggleSidebar();
    context?.closeSidebar();
    expect(context?.isSidebarOpen.value).toBe(false);
  });

  it('closes the phone menu when the window grows to desktop', async () => {
    vi.useFakeTimers();
    await resizeTo(400);
    mount(CLayout, { slots: { header: () => h(Probe) } });

    context?.openSidebar();
    await resizeTo(1280);

    expect(context?.isSidebarOpen.value).toBe(false);
  });

  it('gives no context outside a layout', () => {
    mount(Probe);

    expect(context).toBeNull();
  });
});

describe('useViewport', () => {
  afterEach(() => {
    vi.useRealTimers();
    window.innerWidth = 1280;
  });

  it('follows the window width outside any layout', async () => {
    vi.useFakeTimers();
    let viewport: ReturnType<typeof useViewport> | undefined;

    mount(
      defineComponent({
        setup() {
          viewport = useViewport();

          return () => null;
        },
      }),
    );

    await resizeTo(500);
    expect(viewport?.width.value).toBe(500);
    expect(viewport?.isMobile.value).toBe(true);

    await resizeTo(1400);
    expect(viewport?.width.value).toBe(1400);
    expect(viewport?.isMobile.value).toBe(false);
  });

  it('takes its words from a provided locale', () => {
    const wrapper = mount(CConfigProvider, {
      props: {
        target: 'self',
        locale: extendLocale(en, { layout: { skipLink: 'Jump to the page' } }),
      },
      slots: { default: () => h(CLayout, null, { default: () => 'page' }) },
    });

    expect(wrapper.get('a').text()).toBe('Jump to the page');
  });
});
