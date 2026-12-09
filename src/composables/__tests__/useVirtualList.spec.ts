import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import { useVirtualList, type VirtualListOptions } from '../useVirtualList';
import { drawnIndexes, scrollBox, stubVirtualLayout } from './virtualLayout';

// jsdom lays nothing out: the box is 100 px tall and scrolls where told.
function mountList(options: Partial<VirtualListOptions> = {}) {
  const count = ref(1000);
  const itemHeight = ref(10);
  const enabled = ref(true);
  let list!: ReturnType<typeof useVirtualList>;

  const wrapper = mount(
    defineComponent({
      setup() {
        const box = ref<HTMLElement | null>(null);

        list = useVirtualList(box, {
          count: () => count.value,
          itemHeight: () => itemHeight.value,
          enabled: () => enabled.value,
          overscan: 2,
          ...options,
        });

        return () => h('div', { ref: box });
      },
    }),
    { attachTo: document.body },
  );
  const box = wrapper.element as HTMLElement;
  let top = 0;

  Object.defineProperty(box, 'clientHeight', { value: 100 });
  Object.defineProperty(box, 'scrollTop', {
    get: () => top,
    set: (value: number) => (top = value),
  });

  async function scrollTo(value: number): Promise<void> {
    box.scrollTop = value;
    box.dispatchEvent(new Event('scroll'));
    await nextTick();
  }

  const range = () => [
    list.start.value,
    list.end.value,
    list.before.value,
    list.after.value,
  ];

  return { wrapper, box, count, itemHeight, enabled, scrollTo, range };
}

describe('useVirtualList', () => {
  it('draws the items in sight and a few past each edge', async () => {
    const { scrollTo, range, wrapper } = mountList();

    await scrollTo(0);
    expect(range()).toEqual([0, 12, 0, 9880]);

    await scrollTo(500);
    expect(range()).toEqual([48, 62, 480, 9380]);

    await scrollTo(9900);
    expect(range()).toEqual([988, 1000, 9880, 0]);
    wrapper.unmount();
  });

  it('counts the room above the first item', async () => {
    const { scrollTo, range, wrapper } = mountList({ offset: () => 40 });

    await scrollTo(500);
    expect(range()).toEqual([44, 58, 440, 9420]);
    wrapper.unmount();
  });

  it('draws a first few until the height is known, and every item when off', async () => {
    const { scrollTo, range, itemHeight, enabled, wrapper } = mountList({
      initial: 5,
    });

    itemHeight.value = 0;
    await scrollTo(500);
    expect(range()).toEqual([0, 5, 0, 0]);

    itemHeight.value = 10;
    enabled.value = false;
    await nextTick();
    expect(range()).toEqual([0, 1000, 0, 0]);
    wrapper.unmount();
  });

  it('stays within a list that shrinks', async () => {
    const { scrollTo, range, count, wrapper } = mountList();

    await scrollTo(5000);
    count.value = 20;
    await nextTick();
    expect(range()).toEqual([20, 20, 200, 0]);
    wrapper.unmount();
  });

  it('turns off the box’s scroll anchoring while on', async () => {
    const { box, enabled, wrapper } = mountList();

    await nextTick();
    expect(box.style.overflowAnchor).toBe('none');

    enabled.value = false;
    await nextTick();
    expect(box.style.overflowAnchor).toBe('');
    wrapper.unmount();
  });

  it('keeps the first item in sight in place when the height given changes', async () => {
    const offset = ref(40);
    const { box, scrollTo, itemHeight, range, wrapper } = mountList({
      offset: () => offset.value,
    });

    // Item 46 is first in sight, 5 px of it scrolled past.
    await scrollTo(505);

    // A new density: rows 20 px, the header 50.
    itemHeight.value = 20;
    offset.value = 50;
    await nextTick();
    expect(box.scrollTop).toBe(50 + 46 * 20 + 5);
    expect(range()[0]).toBe(46 - 2);

    // At its very top the list stays there.
    await scrollTo(0);
    itemHeight.value = 10;
    offset.value = 40;
    await nextTick();
    expect(box.scrollTop).toBe(0);
    wrapper.unmount();
  });
});

// Items that measure themselves: every tenth a heading 20 px tall, the
// others 10 px, in a box 100 px tall.
describe('useVirtualList, measuring its items', () => {
  let undo: () => void;

  beforeEach(() => {
    undo = stubVirtualLayout({
      heightOf: (element) => (element.dataset.kind === 'head' ? 20 : 10),
      isBox: (element) => element.classList.contains('box'),
      viewHeight: 100,
    });
  });

  afterEach(() => undo());

  function mountMeasured(keep: () => number[] = () => []) {
    let list!: ReturnType<typeof useVirtualList>;
    const kindOf = (index: number) => (index % 10 === 0 ? 'head' : '');

    const wrapper = mount(
      defineComponent({
        setup() {
          const box = ref<HTMLElement | null>(null);
          const content = ref<HTMLElement | null>(null);

          list = useVirtualList(box, {
            count: () => 1000,
            content,
            kindOf,
            keep,
            overscan: 2,
          });

          return () =>
            h('div', { ref: box, class: 'box' }, [
              h(
                'div',
                { ref: content },
                list.items.value.map(({ index }) =>
                  h('div', {
                    key: index,
                    'data-index': index,
                    'data-kind': kindOf(index),
                  }),
                ),
              ),
            ]);
        },
      }),
      { attachTo: document.body },
    );

    return { wrapper, list, box: wrapper.element as HTMLElement };
  }

  it('measures each kind and places every item by them', async () => {
    const { wrapper, list, box } = mountMeasured();

    await flushPromises();
    await nextTick();

    // A hundred groups of 20 + 9 × 10 px; the box shows 100 px, items 0 to
    // 8, and two more are drawn past its edge.
    expect(list.end.value).toBe(11);
    expect(list.after.value).toBe(110 * 100 - 130);

    await scrollBox(box, 1100);
    // 1,100 px is the top of item 100, a heading: 10 groups of 110 px.
    expect(list.start.value).toBe(98);
    expect(list.before.value).toBe(9 * 110 + 20 + 7 * 10);
    // The box ends in item 108; two more past it, the heading 110 last.
    expect(list.end.value).toBe(111);
    expect(list.after.value).toBe(110 * 100 - (11 * 110 + 20));
    expect(drawnIndexes(box)[0]).toBe(98);
    wrapper.unmount();
  });

  it('draws an item kept out of sight in its place, the room around it kept', async () => {
    const { wrapper, list, box } = mountMeasured(() => [500]);

    await flushPromises();
    await nextTick();

    const items = list.items.value;
    const kept = items.at(-1)!;

    expect(kept.index).toBe(500);
    // Item 500 starts 50 groups down; the window ends at item `end`.
    expect(kept.space).toBe(50 * 110 - list.before.value - sum(items));
    expect(list.after.value).toBe(110 * 100 - 50 * 110 - 20);
    expect(drawnIndexes(box)).toContain(500);
    wrapper.unmount();

    // The heights of the window's items, the kept one left out.
    function sum(drawn: { index: number }[]): number {
      return drawn
        .slice(0, -1)
        .reduce((total, { index }) => total + (index % 10 === 0 ? 20 : 10), 0);
    }
  });
});
