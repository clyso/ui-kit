import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CTooltip from '../CTooltip.vue';

function tip(): HTMLElement | null {
  return document.body.querySelector('[role="tooltip"]');
}

enableAutoUnmount(afterEach);

describe('CTooltip', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows after the pointer rests on the trigger', async () => {
    const wrapper = mount(CTooltip, {
      props: { content: '931,322,574,966,784 bytes' },
      slots: { default: '<span>847 TiB</span>' },
      attachTo: document.body,
    });

    await wrapper.get('span, button').trigger('mouseenter');
    expect(tip()).toBeNull();

    await vi.advanceTimersByTimeAsync(400);
    expect(tip()?.textContent).toContain('931,322,574,966,784 bytes');

    await wrapper.get('span, button').trigger('mouseleave');
    await vi.advanceTimersByTimeAsync(120);
    expect(tip()).toBeNull();
  });

  it('places itself again when its text changes, following a moved trigger', async () => {
    let left = 100;
    const wrapper = mount(CTooltip, {
      props: { content: '0:19', show: true },
      slots: { default: '<span>timeline</span>' },
      attachTo: document.body,
    });
    const trigger = wrapper.get('span').element as HTMLElement;

    trigger.getBoundingClientRect = () =>
      ({
        left,
        right: left,
        x: left,
        width: 0,
        top: 300,
        bottom: 314,
        y: 300,
        height: 14,
      }) as DOMRect;
    await wrapper.setProps({ content: '0:20' });
    await vi.runAllTimersAsync();

    const before = tip()?.style.left;

    left = 400;
    await wrapper.setProps({ content: '1:16' });
    await vi.runAllTimersAsync();

    expect(tip()?.textContent).toContain('1:16');
    expect(tip()?.style.left).not.toBe(before);
  });

  it('describes a focusable trigger while open', async () => {
    const wrapper = mount(CTooltip, {
      props: { content: 'Copy access key', showDelay: 0 },
      slots: { default: '<button>Copy</button>' },
      attachTo: document.body,
    });
    const trigger = wrapper.get('span, button');

    expect(trigger.attributes('tabindex')).toBeUndefined();

    await trigger.trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(0);

    expect(wrapper.get('button').attributes('aria-describedby')).toBe(
      tip()?.id,
    );
  });

  it('gives a trigger that takes no focus a tab stop, and no wrapper', async () => {
    const text = mount(CTooltip, {
      props: { content: '2026-09-23 14:02:18 UTC' },
      slots: { default: '<span>2 min ago</span>' },
    });
    const disabledButton = mount(CTooltip, {
      props: { content: 'Needs an SSD index' },
      slots: { default: '<span><button disabled>Reshard</button></span>' },
    });
    const noKeyboard = mount(CTooltip, {
      props: { content: 'Oslo, Rome', keyboard: false },
      slots: { default: '<span>+2 more</span>' },
    });

    expect(text.html().startsWith('<span')).toBe(true);
    expect(text.findAll('span')).toHaveLength(1);
    expect(text.get('span').attributes('tabindex')).toBe('0');
    expect(disabledButton.get('span').attributes('tabindex')).toBe('0');
    expect(noKeyboard.get('span').attributes('tabindex')).toBeUndefined();
  });

  it('closes on Escape', async () => {
    const wrapper = mount(CTooltip, {
      props: { content: 'Frankfurt', showDelay: 0 },
      slots: { default: '<span>Region</span>' },
      attachTo: document.body,
    });

    await wrapper.get('span, button').trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(0);
    expect(tip()).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await wrapper.vm.$nextTick();
    expect(tip()).toBeNull();
  });

  it('shows nothing when disabled or empty', async () => {
    const disabled = mount(CTooltip, {
      props: { content: 'Reason', disabled: true, showDelay: 0 },
      slots: { default: '<span>Split</span>' },
      attachTo: document.body,
    });
    const empty = mount(CTooltip, {
      props: { showDelay: 0 },
      slots: { default: '<span>Split</span>' },
      attachTo: document.body,
    });

    await disabled.get('span').trigger('mouseenter');
    await empty.get('span').trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(0);

    expect(tip()).toBeNull();
  });

  it('adds itself to what already describes the trigger, and leaves it', async () => {
    const wrapper = mount(CTooltip, {
      props: { content: 'Letters and digits', showDelay: 0 },
      slots: { default: '<input aria-describedby="error" />' },
      attachTo: document.body,
    });
    const input = wrapper.get('input');

    await input.trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(0);
    expect(input.attributes('aria-describedby')).toBe(`error ${tip()?.id}`);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await wrapper.vm.$nextTick();
    expect(input.attributes('aria-describedby')).toBe('error');
  });

  it('adds no stop to a box with its own input inside', async () => {
    const wrapper = mount(CTooltip, {
      props: { content: 'Search by name' },
      slots: { default: '<div class="box"><input /></div>' },
    });

    await wrapper.vm.$nextTick();

    expect(wrapper.get('.box').attributes('tabindex')).toBeUndefined();
  });

  it('lets Esc through to an open list of its trigger', async () => {
    const wrapper = mount(CTooltip, {
      props: { content: 'Region', showDelay: 0 },
      slots: { default: '<button aria-expanded="true">Region</button>' },
      attachTo: document.body,
    });
    const button = wrapper.get('button');

    (button.element as HTMLElement).focus();
    await button.trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(0);

    const esc = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });

    button.element.dispatchEvent(esc);
    await wrapper.vm.$nextTick();

    expect(esc.defaultPrevented).toBe(false);
    expect(tip()).toBeNull();
  });

  it('draws the slot again when its text changes', async () => {
    const wrapper = mount({
      components: { CTooltip },
      data: () => ({ items: [{ key: 'a', label: 'Photos' }] }),
      template: `<ul><li v-for="item in items" :key="item.key">
        <CTooltip :content="item.label"><span class="label">{{ item.label }}</span></CTooltip>
      </li></ul>`,
    });

    expect(wrapper.get('.label').text()).toBe('Photos');

    // The same row, a new item: the slot is a new closure.
    await wrapper.setData({ items: [{ key: 'a', label: 'Invoices' }] });

    expect(wrapper.get('.label').text()).toBe('Invoices');

    (
      wrapper.vm as unknown as { items: { key: string; label: string }[] }
    ).items[0].label = 'Archive';
    await wrapper.vm.$nextTick();

    expect(wrapper.get('.label').text()).toBe('Archive');
  });

  it('asks to open and close through v-model:show, and follows it', async () => {
    const wrapper = mount(CTooltip, {
      props: {
        content: 'Copy link',
        show: false,
        'onUpdate:show': (shown: boolean) => wrapper.setProps({ show: shown }),
      },
      slots: { default: '<button>Copy</button>' },
      attachTo: document.body,
    });

    await wrapper.get('button').trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(400);
    expect(wrapper.emitted('update:show')?.[0]).toEqual([true]);
    expect(tip()?.textContent).toContain('Copy link');

    await wrapper.get('button').trigger('mouseleave');
    await vi.advanceTimersByTimeAsync(120);
    expect(wrapper.emitted('update:show')?.at(-1)).toEqual([false]);
    expect(tip()).toBeNull();

    await wrapper.setProps({ show: true });
    expect(tip()?.textContent).toContain('Copy link');
  });

  it('stays shut while bound to false, whatever the pointer', async () => {
    const wrapper = mount(CTooltip, {
      props: { content: 'Copy link', show: false },
      slots: { default: '<button>Copy</button>' },
      attachTo: document.body,
    });

    await wrapper.get('button').trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(400);
    expect(tip()).toBeNull();
  });
});
