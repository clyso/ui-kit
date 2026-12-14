import { mount } from '@vue/test-utils';
import { h, nextTick } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CCoverPage from '../CCoverPage.vue';

async function resizeTo(width: number): Promise<void> {
  window.innerWidth = width;
  window.dispatchEvent(new Event('resize'));
  await vi.runAllTimersAsync();
  await nextTick();
}

describe('CCoverPage', () => {
  afterEach(() => {
    vi.useRealTimers();
    window.innerWidth = 1280;
    document.body.innerHTML = '';
  });

  it('is a page: the banner, the main region with the content, the footer', () => {
    const wrapper = mount(CCoverPage, {
      attachTo: document.body,
      slots: { default: () => h('h1', { class: 'title' }, 'UI Kit') },
    });

    expect(wrapper.find('header').exists()).toBe(true);
    expect(wrapper.find('main .c-cover-page__body .title').exists()).toBe(true);
    expect(wrapper.find('footer').exists()).toBe(true);
    // A keyboard user can jump over the header to the content.
    expect(wrapper.find('a[href^="#"]').text()).toBe('Skip to content');
  });

  it('puts the CLYSO wordmark in the header and a plain CFooter at the foot by default', () => {
    const wrapper = mount(CCoverPage);

    expect(
      wrapper.find('header [role="img"][aria-label="CLYSO"]').exists(),
    ).toBe(true);
    expect(wrapper.find('.c-footer').exists()).toBe(true);
    expect(wrapper.find('.c-header__end').exists()).toBe(false);
  });

  it('takes the header’s brand and end and the footer from its slots', () => {
    const wrapper = mount(CCoverPage, {
      slots: {
        brand: () => h('span', { class: 'own-brand' }, 'CES'),
        end: ({ mobile }: { mobile: boolean }) =>
          h('button', { class: 'theme', 'data-mobile': String(mobile) }),
        footer: () => h('footer', { class: 'own-footer' }),
      },
    });

    expect(wrapper.find('header .own-brand').exists()).toBe(true);
    expect(wrapper.find('header [aria-label="CLYSO"]').exists()).toBe(false);
    expect(
      wrapper.find('.c-header__end .theme').attributes('data-mobile'),
    ).toBe('false');
    expect(wrapper.find('.c-footer').exists()).toBe(false);
    expect(wrapper.find('.own-footer').exists()).toBe(true);
  });

  it('draws the waves behind the page, hidden from a screen reader, a light following the pointer', () => {
    const wrapper = mount(CCoverPage, { attachTo: document.body });
    const stage = wrapper.find<HTMLElement>('.wave-stage');

    expect(stage.attributes('aria-hidden')).toBe('true');
    expect(stage.findAll('.wave-stage__wave')).toHaveLength(4);
    expect(stage.findAll('.wave-stage__outline')).toHaveLength(4);

    vi.spyOn(stage.element, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 1000,
      height: 800,
    } as DOMRect);
    document.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 250, clientY: 400 }),
    );

    expect(stage.element.style.getPropertyValue('--_x')).toBe('25%');
    expect(stage.element.style.getPropertyValue('--_y')).toBe('50%');

    wrapper.unmount();
  });

  it('stands the phone’s band of waves at the top, or at the foot with `mobileWaves="bottom"`', async () => {
    const wrapper = mount(CCoverPage);

    expect(wrapper.classes()).not.toContain('c-cover-page--waves-bottom');
    expect(wrapper.find('.wave-stage').classes()).not.toContain(
      'wave-stage--foot',
    );

    await wrapper.setProps({ mobileWaves: 'bottom' });

    expect(wrapper.classes()).toContain('c-cover-page--waves-bottom');
    expect(wrapper.find('.wave-stage').classes()).toContain('wave-stage--foot');
  });

  it('tells the header’s end it is on a phone below the breakpoint', async () => {
    vi.useFakeTimers();
    await resizeTo(700);
    const wrapper = mount(CCoverPage, {
      props: { breakpoint: 600 },
      slots: {
        end: ({ mobile }: { mobile: boolean }) =>
          h('button', { class: 'theme', 'data-mobile': String(mobile) }),
      },
    });

    expect(wrapper.find('.theme').attributes('data-mobile')).toBe('false');
    expect(wrapper.classes()).not.toContain('c-layout--mobile');

    await resizeTo(500);

    expect(wrapper.find('.theme').attributes('data-mobile')).toBe('true');
    expect(wrapper.classes()).toContain('c-layout--mobile');
  });

  it('passes native attributes to the page’s root', () => {
    const wrapper = mount(CCoverPage, {
      attrs: { id: 'landing', 'data-test': 'cover' },
    });

    expect(wrapper.attributes('id')).toBe('landing');
    expect(wrapper.attributes('data-test')).toBe('cover');
  });
});
