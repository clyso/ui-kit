import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import CEllipsis from '../CEllipsis.vue';

function tip(): HTMLElement | null {
  return document.body.querySelector('[role="tooltip"]');
}

// jsdom lays nothing out: the text is as wide as `scrollWidth` says.
function sizes(scroll: number, client: number): void {
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(scroll);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(client);
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(
    scroll,
  );
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(
    client,
  );
}

const LONG = 'replication-target-eu-central-ceph-prod-03-archive';

enableAutoUnmount(afterEach);

describe('CEllipsis', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shows the whole text when it is cut, and takes a tab stop', async () => {
    sizes(400, 120);

    const wrapper = mount(CEllipsis, {
      slots: { default: LONG },
      attachTo: document.body,
    });

    await nextTick();

    const text = wrapper.get('.c-ellipsis__text');

    expect(text.attributes('tabindex')).toBe('0');

    await text.trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(400);

    expect(tip()?.textContent).toContain(LONG);
  });

  it('is plain text when it fits: no tooltip, no tab stop', async () => {
    sizes(80, 120);

    const wrapper = mount(CEllipsis, {
      slots: { default: 'photos' },
      attachTo: document.body,
    });
    const text = wrapper.get('.c-ellipsis__text');

    expect(text.attributes('tabindex')).toBeUndefined();

    await text.trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(400);

    expect(tip()).toBeNull();
  });

  it('cuts after more lines', async () => {
    sizes(80, 40);

    const wrapper = mount(CEllipsis, {
      props: { lineClamp: 2 },
      slots: { default: LONG },
    });

    await nextTick();

    expect(wrapper.classes()).toContain('c-ellipsis--lines');
    expect(wrapper.attributes('style')).toContain('--_lines: 2');
    expect(wrapper.get('.c-ellipsis__text').attributes('tabindex')).toBe('0');
  });

  it('takes no tab stop inside a control', async () => {
    sizes(400, 120);

    const wrapper = mount(
      {
        components: { CEllipsis },
        template: `<a href="#"><CEllipsis>${LONG}</CEllipsis></a>`,
      },
      { attachTo: document.body },
    );

    await nextTick();

    expect(
      wrapper.get('.c-ellipsis__text').attributes('tabindex'),
    ).toBeUndefined();
  });

  it('measures again when the text changes at the same width', async () => {
    sizes(80, 120);

    const wrapper = mount(
      {
        components: { CEllipsis },
        data: () => ({ text: 'photos' }),
        template: '<CEllipsis>{{ text }}</CEllipsis>',
      },
      { attachTo: document.body },
    );

    await nextTick();
    expect(
      wrapper.get('.c-ellipsis__text').attributes('tabindex'),
    ).toBeUndefined();

    sizes(400, 120);
    await wrapper.setData({ text: LONG });
    await vi.advanceTimersByTimeAsync(0);
    await nextTick();

    expect(wrapper.get('.c-ellipsis__text').attributes('tabindex')).toBe('0');

    sizes(80, 120);
    await wrapper.setData({ text: 'photos' });
    await vi.advanceTimersByTimeAsync(0);
    await nextTick();

    expect(
      wrapper.get('.c-ellipsis__text').attributes('tabindex'),
    ).toBeUndefined();
  });

  describe('tail', () => {
    it('keeps the end in view and cuts the head', async () => {
      sizes(400, 200);

      const wrapper = mount(CEllipsis, {
        props: { tail: 6 },
        slots: { default: 'mcb-archive-2024-q3.log' },
        attachTo: document.body,
      });

      await nextTick();

      expect(wrapper.classes()).toContain('c-ellipsis--tail');
      expect(wrapper.get('.c-ellipsis__head').text()).toBe('mcb-archive-2024-');
      expect(wrapper.get('.c-ellipsis__tail').text()).toBe('q3.log');
      // Copied or read, the text is whole.
      expect(wrapper.get('.c-ellipsis__text').text()).toBe(
        'mcb-archive-2024-q3.log',
      );

      await wrapper.get('.c-ellipsis__text').trigger('mouseenter');
      await vi.advanceTimersByTimeAsync(400);

      expect(tip()?.textContent).toContain('mcb-archive-2024-q3.log');
    });

    it('draws text shorter than the tail as it is', () => {
      const wrapper = mount(CEllipsis, {
        props: { tail: 10 },
        slots: { default: 'short' },
      });

      expect(wrapper.find('.c-ellipsis__tail').exists()).toBe(false);
      expect(wrapper.text()).toBe('short');
    });

    it('is ignored, with a warning, over more lines', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const wrapper = mount(CEllipsis, {
        props: { tail: 6, lineClamp: 2 },
        slots: { default: LONG },
      });

      expect(wrapper.find('.c-ellipsis__tail').exists()).toBe(false);
      expect(warn.mock.calls.flat().join(' ')).toContain('`lineClamp`');
      warn.mockRestore();
    });

    it('is ignored, with a warning, over markup', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const wrapper = mount(CEllipsis, {
        props: { tail: 6 },
        slots: { default: '<b>ceph</b>-prod-03-archive' },
      });

      expect(wrapper.find('.c-ellipsis__tail').exists()).toBe(false);
      expect(wrapper.find('b').exists()).toBe(true);
      expect(warn.mock.calls.flat().join(' ')).toContain('markup');
      warn.mockRestore();
    });

    it('copies the text as one line', async () => {
      const wrapper = mount(CEllipsis, {
        props: { tail: 6 },
        slots: { default: 'mcb-archive-2024-q3.log' },
        attachTo: document.body,
      });
      const selection = vi.spyOn(window, 'getSelection').mockReturnValue({
        toString: () => 'mcb-archive-2024-\nq3.log',
      } as Selection);
      const setData = vi.fn();
      const event = new Event('copy', { bubbles: true, cancelable: true });

      Object.assign(event, { clipboardData: { setData } });
      wrapper.get('.c-ellipsis__text').element.dispatchEvent(event);

      expect(setData).toHaveBeenCalledWith(
        'text/plain',
        'mcb-archive-2024-q3.log',
      );
      selection.mockRestore();
    });
  });
});
