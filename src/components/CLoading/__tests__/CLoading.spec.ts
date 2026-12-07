import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick } from 'vue';
import CLoading from '../CLoading.vue';

function content(wrapper: ReturnType<typeof mount>) {
  return wrapper.find('.c-loading__content');
}

function status(wrapper: ReturnType<typeof mount>) {
  return wrapper.find('[role="status"]');
}

describe('CLoading', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shows its content and nothing else while idle', () => {
    const wrapper = mount(CLoading, {
      slots: { default: () => h('p', 'Replication lag') },
    });

    expect(wrapper.text()).toBe('Replication lag');
    expect(content(wrapper).attributes('aria-busy')).toBeUndefined();
    expect(content(wrapper).attributes('inert')).toBeUndefined();
    expect(wrapper.find('.c-loading-veil').exists()).toBe(false);
  });

  it('marks the content busy, not the root that holds the status', async () => {
    const wrapper = mount(CLoading, { props: { showDelay: 0, loading: true } });

    expect(content(wrapper).attributes('aria-busy')).toBe('true');
    expect(wrapper.attributes('aria-busy')).toBeUndefined();
    expect(content(wrapper).find('[role="status"]').exists()).toBe(false);
    expect(status(wrapper).exists()).toBe(true);
  });

  it('is busy at once, but draws the overlay only after the delay', async () => {
    const wrapper = mount(CLoading, {
      props: { label: 'Refreshing' },
      slots: { default: () => h('p', 'Replication lag') },
    });

    await wrapper.setProps({ loading: true });

    expect(content(wrapper).attributes('aria-busy')).toBe('true');
    expect(wrapper.find('.c-loading-veil').exists()).toBe(false);
    expect(content(wrapper).attributes('inert')).toBeUndefined();

    vi.advanceTimersByTime(199);
    await nextTick();
    expect(wrapper.find('.c-loading-veil').exists()).toBe(false);

    vi.advanceTimersByTime(1);
    await nextTick();
    expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
    expect(content(wrapper).attributes('inert')).toBeDefined();
    expect(wrapper.classes()).toContain('c-loading--shown');
    expect(wrapper.find('.c-loading__content p').exists()).toBe(true);
  });

  it('tells its content while its own spinner is drawn', async () => {
    const seen: boolean[] = [];
    const wrapper = mount(CLoading, {
      slots: {
        default: ({ spinning }: { spinning: boolean }) => {
          seen.push(spinning);

          return h('p', spinning ? 'aside' : 'here');
        },
      },
    });

    expect(wrapper.text()).toBe('here');

    await wrapper.setProps({ loading: true });
    vi.advanceTimersByTime(199);
    await nextTick();
    expect(wrapper.find('p').text()).toBe('here');

    vi.advanceTimersByTime(1);
    await nextTick();
    expect(wrapper.find('p').text()).toBe('aside');

    await wrapper.setProps({ loading: false });
    vi.advanceTimersByTime(300);
    await nextTick();
    expect(wrapper.find('p').text()).toBe('here');
    expect(seen).toContain(true);
  });

  it('never flashes for an answer faster than the delay', async () => {
    const wrapper = mount(CLoading, { props: { showDelay: 200 } });

    await wrapper.setProps({ loading: true });
    vi.advanceTimersByTime(150);
    await wrapper.setProps({ loading: false });
    vi.advanceTimersByTime(500);
    await nextTick();

    expect(wrapper.find('.c-loading-veil').exists()).toBe(false);
    expect(content(wrapper).attributes('aria-busy')).toBeUndefined();
  });

  it('once shown, stays at least 300 ms', async () => {
    const wrapper = mount(CLoading, { props: { showDelay: 0 } });

    await wrapper.setProps({ loading: true });
    expect(wrapper.find('.c-loading-veil').exists()).toBe(true);

    vi.advanceTimersByTime(50);
    await wrapper.setProps({ loading: false });
    expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
    expect(content(wrapper).attributes('aria-busy')).toBeUndefined();

    vi.advanceTimersByTime(249);
    await nextTick();
    expect(wrapper.find('.c-loading-veil').exists()).toBe(true);

    vi.advanceTimersByTime(1);
    await nextTick();
    expect(wrapper.classes()).not.toContain('c-loading--shown');
    expect(content(wrapper).attributes('inert')).toBeUndefined();
  });

  it('goes at once when it has been shown long enough', async () => {
    const wrapper = mount(CLoading, { props: { showDelay: 0, loading: true } });

    expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
    vi.advanceTimersByTime(1000);
    await wrapper.setProps({ loading: false });

    expect(wrapper.classes()).not.toContain('c-loading--shown');
  });

  it('starts over the delay when loading starts while mounted', async () => {
    const wrapper = mount(CLoading, { props: { loading: true } });

    expect(wrapper.find('.c-loading-veil').exists()).toBe(false);
    vi.advanceTimersByTime(200);
    await nextTick();
    expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
  });

  it('draws the label under the spinner and reads it out politely', async () => {
    const wrapper = mount(CLoading, {
      props: { label: 'Saving', showDelay: 0 },
    });

    expect(status(wrapper).exists()).toBe(true);
    expect(status(wrapper).text()).toBe('');

    await wrapper.setProps({ loading: true });

    expect(status(wrapper).text()).toBe('Saving');
    expect(wrapper.find('.c-loading-veil__label').text()).toBe('Saving');
    // The drawing is hidden: the status already says it, once.
    expect(
      wrapper.find('.c-loading-veil__spinner').attributes('aria-hidden'),
    ).toBe('true');
    expect(
      wrapper.find('.c-loading-veil__label').attributes('aria-hidden'),
    ).toBe('true');
    // `md` by default; `size` sets it.
    expect(wrapper.find('.c-loading-veil--md').exists()).toBe(true);

    await wrapper.setProps({ size: 'lg' });

    expect(wrapper.find('.c-loading-veil--lg').exists()).toBe(true);
  });

  it('says "Loading" with no label, and draws no text', async () => {
    const wrapper = mount(CLoading, { props: { showDelay: 0, loading: true } });

    expect(status(wrapper).text()).toBe('Loading');
    expect(wrapper.find('.c-loading-veil__label').exists()).toBe(false);
  });

  it('keeps the focus from falling to the page, and gives it back', async () => {
    const wrapper = mount(CLoading, {
      attachTo: document.body,
      props: { showDelay: 0 },
      slots: { default: () => h('button', { type: 'button' }, 'Save') },
    });
    const button = wrapper.find('button').element as HTMLButtonElement;

    button.focus();
    expect(document.activeElement).toBe(button);

    await wrapper.setProps({ loading: true });

    expect(document.activeElement).toBe(wrapper.element);
    expect(wrapper.attributes('tabindex')).toBe('-1');

    vi.advanceTimersByTime(300);
    await wrapper.setProps({ loading: false });
    await nextTick();

    expect(document.activeElement).toBe(button);
    expect(wrapper.attributes('tabindex')).toBeUndefined();
    wrapper.unmount();
  });

  it('keeps the focus on itself when what had it is gone', async () => {
    const Host = defineComponent({
      props: { loading: Boolean, button: Boolean },
      setup: (props) => () =>
        h(
          CLoading,
          { loading: props.loading, showDelay: 0 },
          {
            default: () =>
              props.button ? h('button', { type: 'button' }, 'Save') : 'Saved',
          },
        ),
    });
    const wrapper = mount(Host, {
      attachTo: document.body,
      props: { button: true },
    });
    const root = wrapper.find('.c-loading').element as HTMLElement;

    (wrapper.find('button').element as HTMLButtonElement).focus();
    await wrapper.setProps({ loading: true });
    expect(document.activeElement).toBe(root);

    await wrapper.setProps({ button: false });
    vi.advanceTimersByTime(300);
    await wrapper.setProps({ loading: false });
    await nextTick();

    expect(document.activeElement).toBe(root);
    expect(root.getAttribute('tabindex')).toBe('-1');

    // The focus leaves in this window: the holder lets go.
    vi.spyOn(document, 'hasFocus').mockReturnValue(true);
    root.blur();
    expect(root.hasAttribute('tabindex')).toBe(false);
    wrapper.unmount();
  });

  it('re-arms the wait with what is left when the delay changes', async () => {
    const wrapper = mount(CLoading, { props: { showDelay: 1000 } });

    await wrapper.setProps({ loading: true });
    vi.advanceTimersByTime(150);
    await wrapper.setProps({ showDelay: 200 });

    vi.advanceTimersByTime(49);
    await nextTick();
    expect(wrapper.find('.c-loading-veil').exists()).toBe(false);

    vi.advanceTimersByTime(1);
    await nextTick();
    expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
  });

  it('shows at once when a new delay has already run out', async () => {
    const wrapper = mount(CLoading, { props: { showDelay: 1000 } });

    await wrapper.setProps({ loading: true });
    vi.advanceTimersByTime(300);
    await wrapper.setProps({ showDelay: 200 });

    expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
  });

  it('clears its timers when unmounted', async () => {
    const wrapper = mount(CLoading, { props: { loading: true } });

    wrapper.unmount();

    expect(vi.getTimerCount()).toBe(0);
  });

  it('draws an indicator of its own in place of the spinner, read as it is', async () => {
    const wrapper = mount(CLoading, {
      props: { loading: true, showDelay: 0, label: 'Restoring photos' },
      slots: {
        default: () => h('p', 'photos · 412 GB'),
        indicator: () =>
          h('div', {
            role: 'progressbar',
            'aria-label': 'Restore',
            'aria-valuenow': 40,
          }),
      },
    });

    await nextTick();

    const bar = wrapper.get('.c-loading-veil [role="progressbar"]');

    expect(wrapper.find('.c-loading-veil__spinner').exists()).toBe(false);
    expect(bar.element.closest('[aria-hidden="true"]')).toBeNull();
    expect(wrapper.get('.c-loading-veil__label').text()).toBe(
      'Restoring photos',
    );
    expect(status(wrapper).text()).toBe('Restoring photos');
  });

  describe('fullscreen', () => {
    const showModal = HTMLDialogElement.prototype.showModal;
    const close = HTMLDialogElement.prototype.close;

    // jsdom has the element but not its modal behaviour.
    beforeEach(() => {
      HTMLDialogElement.prototype.showModal = function (
        this: HTMLDialogElement,
      ) {
        this.setAttribute('open', '');
      };
      HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
        this.removeAttribute('open');
      };
    });

    afterEach(() => {
      HTMLDialogElement.prototype.showModal = showModal;
      HTMLDialogElement.prototype.close = close;
    });

    function screen(): HTMLDialogElement | null {
      return document.body.querySelector('dialog.c-loading__screen');
    }

    async function settle(): Promise<void> {
      for (let i = 0; i < 4; i += 1) {
        await nextTick();
      }
    }

    it('covers the window in a modal dialog, after the delay, and locks the scroll', async () => {
      const wrapper = mount(CLoading, {
        props: { fullscreen: true, label: 'Switching to ceph-prod-2' },
        slots: { default: () => h('p', 'Clusters') },
        attachTo: document.body,
        global: { stubs: { transition: false } },
      });

      await wrapper.setProps({ loading: true });
      await settle();
      expect(screen()).toBeNull();

      vi.advanceTimersByTime(200);
      await settle();

      const dialog = screen();

      expect(dialog?.open).toBe(true);
      expect(document.documentElement.style.overflow).toBe('hidden');
      // Named by what it says; no live region inside: the name is heard as
      // the focus moves in.
      expect(
        document.getElementById(dialog?.getAttribute('aria-labelledby') ?? '')
          ?.textContent,
      ).toBe('Switching to ceph-prod-2');
      expect(dialog?.querySelector('[role="status"]')).toBeNull();
      expect(dialog?.querySelector('.c-loading-veil--screen')).not.toBeNull();
      // The content stays as it is, under it: no veil, not dimmed, busy.
      expect(wrapper.find('.c-loading-veil').exists()).toBe(false);
      expect(wrapper.classes()).not.toContain('c-loading--shown');
      expect(content(wrapper).attributes('inert')).toBeUndefined();
      expect(content(wrapper).attributes('aria-busy')).toBe('true');

      wrapper.unmount();
      expect(document.documentElement.style.overflow).toBe('');
    });

    it('ignores Esc, opens again if the browser closes it, and goes once done', async () => {
      const wrapper = mount(CLoading, {
        props: { fullscreen: true, loading: true, showDelay: 0 },
        attachTo: document.body,
        global: { stubs: { transition: false } },
      });

      await settle();

      const dialog = screen() as HTMLDialogElement;
      const escape = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      });
      const cancel = new Event('cancel', { cancelable: true });

      dialog.dispatchEvent(escape);
      dialog.dispatchEvent(cancel);
      expect(escape.defaultPrevented).toBe(true);
      expect(cancel.defaultPrevented).toBe(true);

      dialog.removeAttribute('open');
      dialog.dispatchEvent(new Event('close'));
      expect(dialog.open).toBe(true);

      // Held its minimum, then it fades out and closes.
      await wrapper.setProps({ loading: false });
      vi.advanceTimersByTime(300);
      await settle();
      vi.runAllTimers();
      await settle();

      expect(screen()).toBeNull();
      expect(document.documentElement.style.overflow).toBe('');
      wrapper.unmount();
    });

    it('puts an indicator of its own on the screen', async () => {
      const wrapper = mount(CLoading, {
        props: { fullscreen: true, loading: true, showDelay: 0 },
        slots: {
          indicator: () =>
            h('div', { class: 'restore-bar', role: 'progressbar' }),
        },
        attachTo: document.body,
        global: { stubs: { transition: false } },
      });

      await settle();

      expect(screen()?.querySelector('.restore-bar')).not.toBeNull();
      expect(screen()?.querySelector('.c-loading-veil__spinner')).toBeNull();
      // No block of its own to lay out.
      expect(wrapper.find('.c-loading__content').exists()).toBe(false);
      wrapper.unmount();
    });
  });
});
