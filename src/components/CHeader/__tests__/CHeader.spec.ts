import { mount } from '@vue/test-utils';
import { h, nextTick } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CLayout from '../../CLayout/CLayout.vue';
import CPopover from '../../CPopover/CPopover.vue';
import CHeader from '../CHeader.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

async function resizeTo(width: number): Promise<void> {
  window.innerWidth = width;
  window.dispatchEvent(new Event('resize'));
  await vi.runAllTimersAsync();
  await nextTick();
}

function inLayout(
  bar: Record<string, unknown> = {},
  barSlots: Record<string, unknown> = {},
  withSidebar = true,
) {
  return mount(CLayout, {
    attachTo: document.body,
    slots: {
      header: () => h(CHeader, bar, barSlots),
      ...(withSidebar ? { sidebar: () => h('nav', 'menu') } : {}),
      default: () => 'page',
    },
  });
}

describe('CHeader', () => {
  afterEach(async () => {
    vi.useRealTimers();
    window.innerWidth = 1280;
    document.body.innerHTML = '';
  });

  it('is the banner landmark with the brand at the start and the rest at the end', () => {
    const wrapper = mount(CHeader, {
      slots: {
        brand: '<span class="brand">CLYSO</span>',
        start: '<span class="scope">Fleet</span>',
        end: '<button class="help">Help</button>',
      },
    });

    expect(wrapper.find('header').exists()).toBe(true);
    expect(wrapper.find('.c-header__start .brand').exists()).toBe(true);
    expect(wrapper.find('.c-header__start .scope').exists()).toBe(true);
    expect(wrapper.find('.c-header__end .help').exists()).toBe(true);
  });

  it('has no menu button on a desktop', async () => {
    vi.useFakeTimers();
    await resizeTo(1280);
    const wrapper = inLayout();

    expect(wrapper.find('.c-header__menu').exists()).toBe(false);
  });

  it('opens and closes the menu drawer from its menu button on a phone', async () => {
    vi.useFakeTimers();
    await resizeTo(400);
    const wrapper = inLayout({ menuLabel: 'Show the menu' });
    const button = wrapper.find('.c-header__menu');

    expect(button.attributes('aria-label')).toBe('Show the menu');
    expect(button.attributes('aria-expanded')).toBe('false');

    await button.trigger('click');
    expect(button.attributes('aria-expanded')).toBe('true');

    await button.trigger('click');
    expect(button.attributes('aria-expanded')).toBe('false');
  });

  it('has no menu button when the layout has no menu', async () => {
    vi.useFakeTimers();
    await resizeTo(400);
    const wrapper = inLayout({}, {}, false);

    expect(wrapper.find('.c-header__menu').exists()).toBe(false);
  });

  it('tells its slots whether it is on a phone', async () => {
    vi.useFakeTimers();
    await resizeTo(400);
    const wrapper = inLayout(
      {},
      { end: ({ mobile }: { mobile: boolean }) => `mobile:${mobile}` },
    );

    expect(wrapper.find('.c-header__end').text()).toContain('mobile:true');
  });

  it('opens what did not fit under a ⋮ on a phone, and closes it on Esc or a press outside', async () => {
    vi.useFakeTimers();
    await resizeTo(400);
    const wrapper = inLayout(
      { moreLabel: 'Mehr' },
      {
        sheet: ({ close }: { close: () => void }) =>
          h('button', { class: 'lang', onClick: close }, 'DE'),
      },
    );
    const more = wrapper.findAll('.c-header__end button').at(-1);

    expect(more?.attributes('aria-label')).toBe('Mehr');
    expect(wrapper.find('.c-header__sheet').exists()).toBe(false);

    await more?.trigger('click');
    expect(wrapper.find('.c-header__sheet').attributes('id')).toBe(
      more?.attributes('aria-controls'),
    );
    expect(more?.attributes('aria-expanded')).toBe('true');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await nextTick();
    expect(wrapper.find('.c-header__sheet').exists()).toBe(false);

    await more?.trigger('click');
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await nextTick();
    expect(wrapper.find('.c-header__sheet').exists()).toBe(false);

    await more?.trigger('click');
    await wrapper.find('.lang').trigger('click');
    expect(wrapper.find('.c-header__sheet').exists()).toBe(false);
  });

  it('keeps the sheet open on a press in a panel opened from it', async () => {
    vi.useFakeTimers();
    await resizeTo(400);
    const wrapper = inLayout(
      {},
      {
        sheet: () =>
          h(
            CPopover,
            {},
            {
              default: () => h('button', { class: 'filters' }, 'Filters'),
              content: () => h('button', { class: 'inside' }, 'Inside'),
            },
          ),
      },
    );

    await wrapper.findAll('.c-header__end button').at(-1)?.trigger('click');
    await wrapper.find('.filters').trigger('click');
    await vi.runAllTimersAsync();

    const inside = document.querySelector('.inside')!;

    expect(inside.closest('.c-header__sheet')).not.toBeNull();

    inside.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await nextTick();
    expect(wrapper.find('.c-header__sheet').exists()).toBe(true);
  });

  it('leaves an Esc already handled, or typed into an input method, alone', async () => {
    vi.useFakeTimers();
    await resizeTo(400);
    const wrapper = inLayout({}, { sheet: () => 'DE' });

    await wrapper.findAll('.c-header__end button').at(-1)?.trigger('click');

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
    expect(wrapper.find('.c-header__sheet').exists()).toBe(true);
  });

  it('stops listening to the document when it goes with the sheet open', async () => {
    vi.useFakeTimers();
    await resizeTo(400);
    const wrapper = inLayout({}, { sheet: () => 'DE' });
    const remove = vi.spyOn(document, 'removeEventListener');

    await wrapper.findAll('.c-header__end button').at(-1)?.trigger('click');
    wrapper.unmount();

    const removed = remove.mock.calls.map(([type]) => type);

    expect(removed).toContain('keydown');
    expect(removed).toContain('pointerdown');
    remove.mockRestore();
  });

  it('shows no ⋮ on a desktop', async () => {
    vi.useFakeTimers();
    await resizeTo(1280);
    const wrapper = inLayout({}, { sheet: () => 'DE' });

    expect(wrapper.find('.c-header__end').exists()).toBe(false);
  });

  it('takes its words from a provided locale', async () => {
    vi.useFakeTimers();
    await resizeTo(400);
    const wrapper = mount(CConfigProvider, {
      props: {
        target: 'self',
        locale: extendLocale(en, { header: { menu: 'Show navigation' } }),
      },
      slots: {
        default: () =>
          h(CLayout, null, {
            header: () => h(CHeader),
            sidebar: () => h('nav', 'menu'),
            default: () => 'page',
          }),
      },
      attachTo: document.body,
    });

    expect(wrapper.get('.c-header__menu').attributes('aria-label')).toBe(
      'Show navigation',
    );
  });
});
