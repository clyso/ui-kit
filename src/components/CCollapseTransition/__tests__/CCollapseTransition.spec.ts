import { mount } from '@vue/test-utils';
import { h, nextTick, ref } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CCollapseTransition from '../CCollapseTransition.vue';

function collapse(show: boolean) {
  return mount(CCollapseTransition, {
    props: { show },
    slots: { default: () => 'Placement groups' },
    global: { stubs: { transition: false } },
  });
}

describe('CCollapseTransition', () => {
  it('renders its content while shown', () => {
    expect(collapse(true).text()).toBe('Placement groups');
  });

  it('renders nothing while hidden', () => {
    expect(collapse(false).find('.c-collapse-transition').exists()).toBe(false);
  });

  it('is shown by default', () => {
    const wrapper = mount(CCollapseTransition, {
      slots: { default: () => 'Placement groups' },
    });

    expect(wrapper.text()).toBe('Placement groups');
  });

  it('puts its attributes on the block that opens', () => {
    const wrapper = mount(CCollapseTransition, {
      attrs: { id: 'recovery-details', class: 'details' },
      slots: { default: () => 'Placement groups' },
    });
    const block = wrapper.find('.c-collapse-transition');

    expect(block.attributes('id')).toBe('recovery-details');
    expect(block.classes()).toContain('details');
  });

  it('opens and closes as show changes', async () => {
    const wrapper = collapse(false);

    await wrapper.setProps({ show: true });
    expect(wrapper.find('.c-collapse-transition').exists()).toBe(true);
  });

  it('slides, and opens and closes at once while disabled', async () => {
    const wrapper = collapse(false);

    await wrapper.setProps({ show: true });
    expect(wrapper.find('.c-collapse-transition').classes()).toContain(
      'c-collapse-enter-active',
    );

    const still = collapse(false);

    await still.setProps({ show: true, disabled: true });

    const block = still.find('.c-collapse-transition');

    expect(block.classes()).not.toContain('c-collapse-enter-active');
    expect(block.attributes('style') ?? '').not.toContain('max-height');

    await still.setProps({ show: false });
    expect(still.find('.c-collapse-transition').exists()).toBe(false);
  });

  describe('in motion', () => {
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    });

    // jsdom lays nothing out: the block is 300 px tall, 120 of them on
    // screen while it opens.
    function stubHeights(): void {
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
        function (this: HTMLElement) {
          const opening =
            this.classList.contains('c-collapse-enter-active') &&
            this.style.transition !== 'none';

          return opening ? 120 : 300;
        },
      );
    }

    it('closes from where the opening got to, not from the full height', async () => {
      stubHeights();
      const wrapper = collapse(false);

      await wrapper.setProps({ show: true });
      const block = wrapper.find('.c-collapse-transition').element;
      const styles: string[] = [];
      const observer = new MutationObserver((records) =>
        styles.push(...records.map((record) => record.oldValue ?? '')),
      );

      observer.observe(block, {
        attributeFilter: ['style'],
        attributeOldValue: true,
      });
      await wrapper.setProps({ show: false });
      await nextTick();

      const heights = styles.map(
        (style) => /max-height: ([^;]+)/.exec(style)?.[1],
      );

      expect(heights).toContain('120px');
      expect(heights.slice(heights.indexOf('120px'))).not.toContain('300px');
    });

    it('reopens from where the closing got to, not from nothing', async () => {
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
        function (this: HTMLElement) {
          return this.classList.contains('c-collapse-leave-active') ? 120 : 300;
        },
      );
      const wrapper = mount(CCollapseTransition, {
        props: { show: true },
        slots: { default: () => 'Placement groups' },
        global: { stubs: { transition: false } },
        attachTo: document.body,
      });

      await wrapper.setProps({ show: false });
      expect(document.querySelector('.c-collapse-leave-active')).not.toBeNull();

      const styles: string[] = [];
      const observer = new MutationObserver((records) =>
        styles.push(...records.map((record) => record.oldValue ?? '')),
      );

      observer.observe(document.body, {
        subtree: true,
        attributeFilter: ['style'],
        attributeOldValue: true,
      });
      await wrapper.setProps({ show: true });
      const block = document.querySelector<HTMLElement>(
        '.c-collapse-transition',
      )!;

      await nextTick();
      observer.disconnect();
      wrapper.unmount();

      const caps = styles.map(
        (style) => /max-height: ([^;]+)/.exec(style)?.[1],
      );

      expect(caps).toContain('120px');
      expect(caps).not.toContain('0px');
      expect(caps).not.toContain('0');
      expect(block.classList).not.toContain('c-collapse-enter-from');
      expect(block.style.maxHeight).toBe('300px');
    });

    it('raises its cap while it opens when the content grows', async () => {
      stubHeights();
      let report: () => void = () => {};

      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(callback: () => void) {
            report = callback;
          }

          observe(): void {}

          disconnect(): void {}
        },
      );

      const show = ref(false);
      const wrapper = mount(
        () =>
          h(CCollapseTransition, { show: show.value }, () =>
            h('div', 'Placement groups'),
          ),
        { global: { stubs: { transition: false } } },
      );

      show.value = true;
      await nextTick();
      const block = wrapper.find('.c-collapse-transition')
        .element as HTMLElement;

      expect(block.style.maxHeight).toBe('300px');

      vi.spyOn(block, 'scrollHeight', 'get').mockReturnValue(480);
      report();

      expect(block.style.maxHeight).toBe('480px');
    });
  });
});
