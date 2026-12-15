import { enableAutoUnmount, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import CSplitterPanel from '../../CSplitterPanel/CSplitterPanel.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import type { SplitterSize } from '../../../types/splitter';
import CSplitter from '../CSplitter.vue';
import { moveBar, resolveSizes } from '../layout';

enableAutoUnmount(afterEach);

// jsdom lays nothing out: the splitter is 1000 × 500 px.
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement) {
      return (
        this.classList.contains('c-splitter')
          ? { width: 1000, height: 500 }
          : { width: 0, height: 0 }
      ) as DOMRect;
    },
  );
});

afterEach(() => {
  vi.restoreAllMocks();
});

interface PanelProps {
  size?: SplitterSize;
  min?: SplitterSize;
  max?: SplitterSize;
  resizable?: boolean;
  collapsible?: boolean;
}

/** A splitter whose panels' sizes are bound with `v-model:size`. */
function splitter(
  panels: PanelProps[],
  props: Record<string, unknown> = {},
): {
  wrapper: VueWrapper;
  sizes: ReturnType<typeof ref<(SplitterSize | undefined)[]>>;
} {
  const sizes = ref(panels.map((panel) => panel.size));
  const Host = defineComponent({
    setup() {
      return () =>
        h(CSplitter, props, () =>
          panels.map((panel, index) =>
            h(
              CSplitterPanel,
              {
                ...panel,
                size: sizes.value![index],
                'onUpdate:size': (value: SplitterSize | undefined) => {
                  sizes.value![index] = value;
                },
              },
              () => `Panel ${index + 1}`,
            ),
          ),
        );
    },
  });
  const wrapper = mount(Host, { attachTo: document.body });

  return { wrapper, sizes };
}

const bars = (w: VueWrapper) => w.findAll('[role="separator"]');
const panelsOf = (w: VueWrapper) => w.findAll('.c-splitter-panel');
const flexOf = (w: VueWrapper) =>
  panelsOf(w).map((panel) => (panel.element as HTMLElement).style.flex);

async function settle(): Promise<void> {
  await nextTick();
  await nextTick();
}

function pointer(
  target: Element,
  type: string,
  init: PointerEventInit = {},
): void {
  target.dispatchEvent(
    new PointerEvent(type, { bubbles: true, button: 0, ...init }),
  );
}

describe('resolveSizes', () => {
  it('gives the sizes asked, and the rest to the panels with none', () => {
    expect(resolveSizes(1000, [{ size: 200 }, {}, { size: '30%' }])).toEqual([
      200, 500, 300,
    ]);
    expect(resolveSizes(1000, [{}, {}])).toEqual([500, 500]);
  });

  it('keeps every panel within its min and max', () => {
    expect(resolveSizes(1000, [{ size: 50, min: 100 }, {}])).toEqual([
      100, 900,
    ]);
    expect(resolveSizes(1000, [{}, { max: '20%' }])).toEqual([800, 200]);
  });

  it('spreads sizes that do not add up, percent before pixels', () => {
    expect(resolveSizes(1000, [{ size: '30%' }, { size: '30%' }])).toEqual([
      500, 500,
    ]);
    expect(resolveSizes(1000, [{ size: 200 }, { size: '40%' }])).toEqual([
      200, 800,
    ]);
  });

  it('shrinks every panel alike when their mins do not fit', () => {
    expect(resolveSizes(300, [{ min: 200 }, { min: 400 }])).toEqual([100, 200]);
  });

  it('keeps a folded collapsible panel at 0, past its min', () => {
    expect(
      resolveSizes(1000, [{ size: 0, min: 100, collapsible: true }, {}]),
    ).toEqual([0, 1000]);
  });
});

describe('moveBar', () => {
  const bounds = [
    { min: 100, max: 600 },
    { min: 200, max: 1000 },
  ];

  it('moves only the two panels beside the bar, within their bounds', () => {
    expect(moveBar([400, 600], 0, 100, bounds, [false, false])).toEqual([
      500, 500,
    ]);
    expect(moveBar([400, 600], 0, -500, bounds, [false, false])).toEqual([
      100, 900,
    ]);
    expect(moveBar([400, 600], 0, 500, bounds, [false, false])).toEqual([
      600, 400,
    ]);
  });

  it('folds a collapsible panel dragged under half its min', () => {
    expect(moveBar([400, 600], 0, -360, bounds, [true, false])).toEqual([
      0, 1000,
    ]);
    expect(moveBar([400, 600], 0, -320, bounds, [true, false])).toEqual([
      100, 900,
    ]);
  });
});

describe('CSplitter', () => {
  it('puts a separator between each two panels, with its values', async () => {
    const { wrapper } = splitter([{ size: 300 }, {}, { size: '20%' }]);

    await settle();

    const separators = bars(wrapper);

    expect(separators).toHaveLength(2);
    expect(separators[0]?.attributes()).toMatchObject({
      'aria-orientation': 'vertical',
      'aria-label': 'Resize panels',
      'aria-valuenow': '30',
      'aria-valuemin': '0',
      'aria-valuemax': '80',
      tabindex: '0',
    });
    expect(separators[0]?.attributes('aria-controls')).toBe(
      panelsOf(wrapper)[0]?.attributes('id'),
    );
    expect(flexOf(wrapper)).toEqual(['0 0 300px', '0 0 500px', '0 0 200px']);
  });

  it('lays the bars horizontally in a vertical splitter', async () => {
    const { wrapper } = splitter([{ size: '40%' }, {}], {
      direction: 'vertical',
    });

    await settle();
    expect(wrapper.find('.c-splitter').classes()).toContain(
      'c-splitter--vertical',
    );
    expect(bars(wrapper)[0]?.attributes('aria-orientation')).toBe('horizontal');
    // 40% of 500 px.
    expect(flexOf(wrapper)[0]).toBe('0 0 200px');
  });

  it('moves the bar by a step with the arrow keys, writing back each unit', async () => {
    const { wrapper, sizes } = splitter([{ size: 300 }, { size: '70%' }]);

    await settle();
    await bars(wrapper)[0]?.trigger('keydown', { key: 'ArrowRight' });
    await settle();
    expect(sizes.value).toEqual([316, '68.4%']);
    expect(bars(wrapper)[0]?.attributes('aria-valuenow')).toBe('32');

    await bars(wrapper)[0]?.trigger('keydown', { key: 'ArrowLeft' });
    await settle();
    expect(sizes.value).toEqual([300, '70%']);

    // The other axis's arrows move a vertical splitter only.
    await bars(wrapper)[0]?.trigger('keydown', { key: 'ArrowDown' });
    expect(sizes.value).toEqual([300, '70%']);
  });

  it('goes to the panel’s min and max with Home and End', async () => {
    const { wrapper, sizes } = splitter([
      { size: 300, min: 200, max: 600 },
      { min: 300 },
    ]);

    await settle();
    await bars(wrapper)[0]?.trigger('keydown', { key: 'Home' });
    await settle();
    expect(sizes.value?.[0]).toBe(200);
    expect(bars(wrapper)[0]?.attributes('aria-valuemin')).toBe('20');

    await bars(wrapper)[0]?.trigger('keydown', { key: 'End' });
    await settle();
    expect(sizes.value?.[0]).toBe(600);
    expect(bars(wrapper)[0]?.attributes('aria-valuemax')).toBe('60');
  });

  it('follows a drag, clamped to min and max, and emits its events', async () => {
    const { wrapper, sizes } = splitter([
      { size: 400, min: 200, max: 700 },
      {},
    ]);

    await settle();

    const handle = bars(wrapper)[0]!.element;
    const root = wrapper.findComponent(CSplitter);

    pointer(handle, 'pointerdown', { clientX: 400 });
    await settle();
    expect(root.classes()).toContain('c-splitter--resizing');

    pointer(handle, 'pointermove', { clientX: 450 });
    await settle();
    expect(sizes.value).toEqual([450, '55%']);

    pointer(handle, 'pointermove', { clientX: 900 });
    await settle();
    expect(sizes.value?.[0]).toBe(700);

    pointer(handle, 'pointermove', { clientX: 0 });
    await settle();
    expect(sizes.value?.[0]).toBe(200);

    pointer(handle, 'pointerup');
    await settle();
    expect(root.classes()).not.toContain('c-splitter--resizing');
    expect(root.emitted('resize-start')?.[0]).toEqual([0, [400, 600]]);
    expect(root.emitted('resize')?.[0]).toEqual([0, [450, 550]]);
    expect(root.emitted('resize-end')?.[0]).toEqual([0, [200, 800]]);

    // Let go, it no longer follows.
    pointer(handle, 'pointermove', { clientX: 500 });
    await settle();
    expect(sizes.value?.[0]).toBe(200);
  });

  it('does not move a bar beside a panel that is not resizable', async () => {
    const { wrapper, sizes } = splitter([{ size: 300, resizable: false }, {}]);

    await settle();

    const bar = bars(wrapper)[0]!;

    expect(bar.attributes('tabindex')).toBeUndefined();
    expect(bar.attributes('aria-valuenow')).toBeUndefined();
    pointer(bar.element, 'pointerdown', { clientX: 300 });
    pointer(bar.element, 'pointermove', { clientX: 400 });
    await bar.trigger('keydown', { key: 'ArrowRight' });
    await settle();
    expect(sizes.value?.[0]).toBe(300);
  });

  it('folds a collapsible panel and opens it again at its size', async () => {
    const { wrapper, sizes } = splitter([
      { size: 300, min: 200, collapsible: true },
      {},
    ]);

    await settle();

    const root = wrapper.findComponent(CSplitter);
    const fold = () => wrapper.findAll('.c-splitter-bar__fold');

    expect(fold()).toHaveLength(1);
    expect(fold()[0]?.attributes('aria-label')).toBe('Collapse panel');

    await fold()[0]?.trigger('click');
    await settle();
    expect(sizes.value).toEqual([0, '100%']);
    expect(panelsOf(wrapper)[0]?.classes()).toContain(
      'c-splitter-panel--folded',
    );
    expect(root.emitted('collapse')?.[0]).toEqual([0, 'start', [0, 1000]]);
    expect(fold()[0]?.attributes('aria-label')).toBe('Expand panel');

    await fold()[0]?.trigger('click');
    await settle();
    expect(sizes.value).toEqual([300, '70%']);
    expect(root.emitted('collapse')?.[1]).toEqual([0, 'end', [300, 700]]);
  });

  it('folds and opens with Enter on the bar', async () => {
    const { wrapper, sizes } = splitter([
      { size: 300 },
      { size: 700, collapsible: true },
    ]);

    await settle();

    const bar = bars(wrapper)[0]!;

    await bar.trigger('keydown', { key: 'Enter' });
    await settle();
    expect(sizes.value).toEqual([1000, 0]);

    await bar.trigger('keydown', { key: 'Enter' });
    await settle();
    expect(sizes.value).toEqual([300, 700]);
  });

  it('puts the panels beside the bar back to their starting sizes on a double-click', async () => {
    const { wrapper, sizes } = splitter([
      { size: 300, collapsible: true },
      { size: '70%' },
    ]);

    await settle();

    const bar = bars(wrapper)[0]!;
    const root = wrapper.findComponent(CSplitter);

    await bar.trigger('keydown', { key: 'ArrowRight' });
    await settle();
    expect(sizes.value).toEqual([316, '68.4%']);

    await bar.trigger('dblclick');
    await settle();
    expect(sizes.value).toEqual([300, '70%']);
    expect(root.emitted('resize-end')?.at(-1)).toEqual([0, [300, 700]]);

    // A folded panel opens again at its starting size: the double-click
    // never folds.
    await wrapper.find('.c-splitter-bar__fold').trigger('click');
    await settle();
    expect(sizes.value).toEqual([0, '100%']);

    await bar.trigger('dblclick');
    await settle();
    expect(sizes.value).toEqual([300, '70%']);
    expect(root.emitted('collapse')).toHaveLength(1);
  });

  it('resets only the two panels beside the bar, keeping their share of the room they have now', async () => {
    const { wrapper, sizes } = splitter([{ size: 200 }, {}, {}]);

    await settle();
    // 200, 400 and 400 px. The first bar moves 32 px, then the second
    // bar is reset: its panels share 368 + 400 px half and half.
    await bars(wrapper)[0]?.trigger('keydown', { key: 'ArrowRight' });
    await bars(wrapper)[0]?.trigger('keydown', { key: 'ArrowRight' });
    await settle();
    expect(sizes.value).toEqual([232, '36.8%', undefined]);

    await bars(wrapper)[1]?.trigger('dblclick');
    await settle();
    expect(flexOf(wrapper)).toEqual(['0 0 232px', '0 0 384px', '0 0 384px']);
  });

  it('does not reset a bar beside a panel that is not resizable', async () => {
    const { wrapper, sizes } = splitter([
      { size: 300, resizable: false, collapsible: true },
      {},
    ]);

    await settle();
    await bars(wrapper)[0]?.trigger('dblclick');
    await settle();
    expect(sizes.value?.[0]).toBe(300);
  });

  it('takes the bar into the Tab order when only a fold is possible', async () => {
    const { wrapper } = splitter([
      { size: 300, resizable: false, collapsible: true },
      {},
    ]);

    await settle();
    expect(bars(wrapper)[0]?.attributes('tabindex')).toBe('0');
  });

  it('keeps the sizes it is dragged to when a size is given without v-model', async () => {
    const wrapper = mount(
      defineComponent({
        setup: () => () =>
          h(CSplitter, null, () => [
            h(CSplitterPanel, { size: 300 }, () => 'A'),
            h(CSplitterPanel, null, () => 'B'),
          ]),
      }),
      { attachTo: document.body },
    );

    await settle();
    await bars(wrapper)[0]?.trigger('keydown', { key: 'ArrowRight' });
    await settle();
    expect(flexOf(wrapper)[0]).toBe('0 0 316px');
  });

  it('nests: a vertical splitter inside a panel of a horizontal one', async () => {
    const wrapper = mount(
      defineComponent({
        setup: () => () =>
          h(CSplitter, null, () => [
            h(CSplitterPanel, { size: 300 }, () => 'Tree'),
            h(CSplitterPanel, null, () =>
              h(CSplitter, { direction: 'vertical' }, () => [
                h(CSplitterPanel, null, () => 'Outline'),
                h(CSplitterPanel, null, () => 'JSON'),
              ]),
            ),
          ]),
      }),
      { attachTo: document.body },
    );

    await settle();

    const orientations = bars(wrapper).map((bar) =>
      bar.attributes('aria-orientation'),
    );

    expect(orientations).toEqual(['vertical', 'horizontal']);
  });

  it('reads its words from the locale, and from its props over it', async () => {
    const words = extendLocale(en, {
      splitter: { resize: 'Drag', collapse: 'Fold', expand: 'Unfold' },
    });
    const wrapper = mount(
      defineComponent({
        setup: () => () =>
          h(CConfigProvider, { locale: words }, () =>
            h(CSplitter, null, () => [
              h(CSplitterPanel, { collapsible: true }, () => 'A'),
              h(CSplitterPanel, null, () => 'B'),
            ]),
          ),
      }),
      { attachTo: document.body },
    );

    await settle();
    expect(bars(wrapper)[0]?.attributes('aria-label')).toBe('Drag');
    expect(wrapper.find('.c-splitter-bar__fold').attributes('aria-label')).toBe(
      'Fold',
    );

    const own = splitter([{}, {}], { resizeLabel: 'Resize the editor' });

    await settle();
    expect(bars(own.wrapper)[0]?.attributes('aria-label')).toBe(
      'Resize the editor',
    );
  });
});
