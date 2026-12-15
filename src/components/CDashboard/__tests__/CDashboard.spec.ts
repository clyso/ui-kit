import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import type { DashboardItem } from '../../../types/dashboard';
import CCard from '../../CCard/CCard.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import CStatCard from '../../CStatCard/CStatCard.vue';
import CDashboard from '../CDashboard.vue';

const LAYOUT: DashboardItem[] = [
  { key: 'cpu', x: 0, y: 0, w: 6, h: 2 },
  { key: 'disk', x: 0, y: 2, w: 6, h: 2 },
];

type Props = InstanceType<typeof CDashboard>['$props'];

function mountDashboard(props: Partial<Props> = {}, slots = {}) {
  return mount(CDashboard, {
    props: { layout: LAYOUT, ...props },
    slots: {
      'item-cpu': () => h(CCard, { title: 'CPU' }, () => 'cpu chart'),
      'item-disk': () => h(CCard, { title: 'Disk' }, () => 'disk chart'),
      ...slots,
    },
    attachTo: document.body,
  });
}

const grips = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('[data-dashboard-grip]');

const blocks = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('.c-dashboard__block');

const live = (wrapper: ReturnType<typeof mount>) =>
  wrapper.find('[aria-live="polite"]').text();

/** The layout handed to `update:layout`, each block as `[x, y, w, h]`. */
function lastLayout(wrapper: ReturnType<typeof mount>) {
  const layout = wrapper.emitted('update:layout')?.at(-1)?.[0] as
    DashboardItem[] | undefined;

  return layout?.map((item) => [item.key, item.x, item.y, item.w, item.h]);
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('CDashboard', () => {
  it('draws each block’s slot in its cell of the grid', () => {
    const wrapper = mountDashboard();
    const [cpu, disk] = blocks(wrapper);

    expect(cpu!.text()).toContain('cpu chart');
    expect(cpu!.attributes('style')).toContain('--_col: 1 / span 6');
    expect(cpu!.attributes('style')).toContain('--_row: 1 / span 2');
    expect(disk!.attributes('style')).toContain('--_row: 3 / span 2');
  });

  it('lays the grid out in `column` columns', () => {
    const wrapper = mountDashboard({ column: 6 });

    expect(wrapper.find('.c-dashboard__grid').attributes('style')).toContain(
      '--_columns: 6',
    );
  });

  it('draws a block with no slot of its own from `#item`', () => {
    const wrapper = mount(CDashboard, {
      props: { layout: LAYOUT },
      slots: {
        item: ({ item }: { item: DashboardItem }) => `block ${item.key}`,
      },
    });

    expect(blocks(wrapper).map((block) => block.text())).toEqual([
      'block cpu',
      'block disk',
    ]);
  });

  it('draws what overlaps or leaves the grid risen and apart', () => {
    const wrapper = mountDashboard({
      layout: [
        { key: 'cpu', x: 10, y: 5, w: 6, h: 2 },
        { key: 'disk', x: 6, y: 6, w: 6, h: 2 },
      ],
    });
    const [cpu, disk] = blocks(wrapper);

    expect(cpu!.attributes('style')).toContain('--_col: 7 / span 6');
    expect(cpu!.attributes('style')).toContain('--_row: 1 / span 2');
    expect(disk!.attributes('style')).toContain('--_row: 3 / span 2');
    // Nothing handed back until the user moves a block.
    expect(wrapper.emitted('update:layout')).toBeUndefined();
  });

  it('puts the blocks in the page in reading order', () => {
    const wrapper = mountDashboard({
      layout: [
        { key: 'disk', x: 0, y: 2, w: 6, h: 2 },
        { key: 'cpu', x: 0, y: 0, w: 6, h: 2 },
      ],
    });

    expect(blocks(wrapper).map((block) => block.text())).toEqual([
      'CPUcpu chart',
      'Diskdisk chart',
    ]);
  });

  describe('empty', () => {
    it('is a small result titled from the locale', () => {
      const wrapper = mountDashboard({ layout: [] });

      expect(wrapper.find('.c-result').exists()).toBe(true);
      expect(wrapper.text()).toContain('No blocks yet');
    });

    it('takes its title from `emptyText`', () => {
      const wrapper = mountDashboard({ layout: [], emptyText: 'Add a chart' });

      expect(wrapper.text()).toContain('Add a chart');
    });

    it('is replaced by `#empty`', () => {
      const wrapper = mountDashboard({ layout: [] }, { empty: () => 'Start' });

      expect(wrapper.find('.c-result').exists()).toBe(false);
      expect(wrapper.text()).toBe('Start');
    });
  });

  describe('editable', () => {
    it('has no grips while off', () => {
      expect(grips(mountDashboard())).toHaveLength(0);
      expect(mountDashboard().find('.c-dashboard__corner').exists()).toBe(
        false,
      );
    });

    it('puts a grip named after the card in each card’s head', () => {
      const wrapper = mountDashboard({ editable: true });
      const grip = grips(wrapper)[0]!;

      expect(grips(wrapper)).toHaveLength(2);
      expect(grip.attributes('aria-label')).toBe('Move CPU');
      expect(
        document.getElementById(grip.attributes('aria-describedby')!)
          ?.textContent,
      ).toBe('Arrow keys move the block, Shift and arrow keys resize it.');
      expect(wrapper.findAll('.c-dashboard__corner')).toHaveLength(2);
    });

    it('gives a block held to one size no resize corner', () => {
      const wrapper = mountDashboard({
        editable: true,
        layout: [
          {
            key: 'cpu',
            x: 0,
            y: 0,
            w: 4,
            h: 2,
            minW: 4,
            maxW: 4,
            minH: 2,
            maxH: 2,
          },
          { key: 'disk', x: 4, y: 0, w: 4, h: 2 },
        ],
      });

      expect(wrapper.findAll('.c-dashboard__corner')).toHaveLength(1);
    });

    it('gives a pinned block no grip and no corner, and leaves it still', async () => {
      const wrapper = mountDashboard({
        editable: true,
        layout: [
          { key: 'cpu', x: 0, y: 0, w: 6, h: 2, static: true },
          { key: 'disk', x: 0, y: 2, w: 6, h: 2 },
        ],
      });

      expect(grips(wrapper)).toHaveLength(1);
      expect(wrapper.findAll('.c-dashboard__corner')).toHaveLength(1);
      expect(blocks(wrapper)[0]!.find('[data-dashboard-grip]').exists()).toBe(
        false,
      );
    });

    it('names a block whose card has no title by its place', () => {
      const wrapper = mountDashboard(
        { editable: true },
        { 'item-disk': () => h(CCard, null, () => 'disk chart') },
      );

      expect(grips(wrapper)[1]!.attributes('aria-label')).toBe('Move Block 2');
    });

    it('makes a stat card a handle too', () => {
      const wrapper = mountDashboard(
        { editable: true },
        { 'item-disk': () => h(CStatCard, { label: 'Used', value: 42 }) },
      );

      expect(grips(wrapper)[1]!.attributes('aria-label')).toBe('Move Used');
    });

    it('gives a card inside a card no grip', () => {
      const wrapper = mountDashboard(
        { editable: true },
        {
          'item-cpu': () =>
            h(CCard, { title: 'CPU' }, () => h(CCard, { title: 'Inner' })),
        },
      );

      expect(
        grips(wrapper).map((grip) => grip.attributes('aria-label')),
      ).toEqual(['Move CPU', 'Move Disk']);
    });
  });

  describe('keyboard', () => {
    it('moves a block with the arrow keys and says where it went', async () => {
      const wrapper = mountDashboard({ editable: true });

      await grips(wrapper)[0]!.trigger('keydown', { key: 'ArrowRight' });

      expect(lastLayout(wrapper)).toEqual([
        ['cpu', 1, 0, 6, 2],
        ['disk', 0, 2, 6, 2],
      ]);
      expect(live(wrapper)).toBe('CPU moved to column 2, row 1');
    });

    it('moves a block down past the next one', async () => {
      const wrapper = mountDashboard({ editable: true });

      await grips(wrapper)[0]!.trigger('keydown', { key: 'ArrowDown' });

      expect(lastLayout(wrapper)).toEqual([
        ['cpu', 0, 2, 6, 2],
        ['disk', 0, 0, 6, 2],
      ]);
    });

    it('resizes a block with Shift and the arrow keys', async () => {
      const wrapper = mountDashboard({ editable: true });

      await grips(wrapper)[0]!.trigger('keydown', {
        key: 'ArrowDown',
        shiftKey: true,
      });

      expect(lastLayout(wrapper)).toEqual([
        ['cpu', 0, 0, 6, 3],
        ['disk', 0, 3, 6, 2],
      ]);
      expect(live(wrapper)).toBe('CPU resized to 6 columns by 3 rows');
    });

    it('holds a resize within the block’s limits', async () => {
      const wrapper = mountDashboard({
        editable: true,
        layout: [{ key: 'cpu', x: 0, y: 0, w: 6, h: 2, minH: 2 }],
      });

      await grips(wrapper)[0]!.trigger('keydown', {
        key: 'ArrowUp',
        shiftKey: true,
      });

      expect(wrapper.emitted('update:layout')).toBeUndefined();
    });

    it('does nothing at the grid’s edge or on other keys', async () => {
      const wrapper = mountDashboard({ editable: true });
      const grip = grips(wrapper)[0]!;

      await grip.trigger('keydown', { key: 'ArrowLeft' });
      await grip.trigger('keydown', { key: 'ArrowUp' });
      await grip.trigger('keydown', { key: 'Enter' });
      await grip.trigger('keydown', { key: 'ArrowRight', ctrlKey: true });

      expect(wrapper.emitted('update:layout')).toBeUndefined();
    });

    it('reads its words from the locale', async () => {
      const words = extendLocale(en, {
        dashboard: {
          move: (name: string) => `Shift ${name}`,
          moved: (name: string, column: number, row: number) =>
            `${name} at ${column}:${row}`,
        },
      });
      const wrapper = mount(
        () =>
          h(CConfigProvider, { locale: words }, () =>
            h(
              CDashboard,
              { layout: LAYOUT, editable: true },
              {
                'item-cpu': () => h(CCard, { title: 'CPU' }),
                'item-disk': () => h(CCard, { title: 'Disk' }),
              },
            ),
          ),
        { attachTo: document.body },
      );
      const grip = wrapper.find('[data-dashboard-grip]');

      expect(grip.attributes('aria-label')).toBe('Shift CPU');
      await grip.trigger('keydown', { key: 'ArrowRight' });
      expect(wrapper.find('[aria-live="polite"]').text()).toBe('CPU at 2:1');
      wrapper.unmount();
    });
  });

  describe('pointer', () => {
    // A grid 600 px wide (12 columns of 50 px, no gaps); every block 300
    // px wide and 128 px tall over 2 rows (64 px a row).
    function layOut() {
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
        function (this: Element) {
          const width = this.classList.contains('c-dashboard__grid')
            ? 600
            : 300;

          return {
            left: 0,
            top: 0,
            right: width,
            bottom: 128,
            width,
            height: 128,
            x: 0,
            y: 0,
            toJSON: () => ({}),
          };
        },
      );
    }

    const pointer = async (
      target: Element,
      type: string,
      init: PointerEventInit = {},
    ) => {
      target.dispatchEvent(
        new PointerEvent(type, { bubbles: true, button: 0, ...init }),
      );
      await nextTick();
    };

    it('moves a block dragged by its grip, handing the layout back on drop', async () => {
      const wrapper = mountDashboard({ editable: true });
      const head = wrapper.find('[data-dashboard-grip]').element;

      layOut();
      await pointer(head, 'pointerdown', { clientX: 10, clientY: 10 });
      await pointer(head, 'pointermove', { clientX: 160, clientY: 12 });
      await pointer(head, 'pointermove', { clientX: 310, clientY: 12 });

      expect(wrapper.find('.c-dashboard__placeholder').exists()).toBe(true);
      expect(wrapper.find('.c-dashboard__block--dragged').exists()).toBe(true);
      // Not while it is held.
      expect(wrapper.emitted('update:layout')).toBeUndefined();

      await pointer(head, 'pointerup', { clientX: 310, clientY: 12 });

      expect(wrapper.emitted('update:layout')).toHaveLength(1);
      expect(lastLayout(wrapper)).toEqual([
        ['cpu', 6, 0, 6, 2],
        ['disk', 0, 0, 6, 2],
      ]);
      expect(live(wrapper)).toBe('CPU moved to column 7, row 1');
      expect(wrapper.find('.c-dashboard__placeholder').exists()).toBe(false);
    });

    it('resizes a block dragged by its corner', async () => {
      const wrapper = mountDashboard({ editable: true });
      const corner = wrapper.find('.c-dashboard__corner').element;

      layOut();
      await pointer(corner, 'pointerdown', { clientX: 300, clientY: 128 });
      // 100 px narrower: 4 columns; 72 px taller: 3 rows.
      await pointer(corner, 'pointermove', { clientX: 200, clientY: 200 });
      await pointer(corner, 'pointerup', { clientX: 200, clientY: 200 });

      expect(lastLayout(wrapper)).toEqual([
        ['cpu', 0, 0, 4, 3],
        ['disk', 0, 3, 6, 2],
      ]);
      expect(live(wrapper)).toBe('CPU resized to 4 columns by 3 rows');
    });

    it('puts the block back on Esc', async () => {
      const wrapper = mountDashboard({ editable: true });
      const head = wrapper.find('[data-dashboard-grip]').element;

      layOut();
      await pointer(head, 'pointerdown', { clientX: 10, clientY: 10 });
      await pointer(head, 'pointermove', { clientX: 310, clientY: 10 });
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await nextTick();
      await pointer(head, 'pointerup', { clientX: 310, clientY: 10 });

      expect(wrapper.emitted('update:layout')).toBeUndefined();
      expect(wrapper.find('.c-dashboard__block--dragged').exists()).toBe(false);
      expect(live(wrapper)).toBe('Move canceled');
    });

    it('leaves the block still when the card is dragged anywhere but its grip', async () => {
      const wrapper = mountDashboard({ editable: true });
      const head = wrapper.find('.c-card__head').element;

      layOut();
      await pointer(head, 'pointerdown', { clientX: 10, clientY: 10 });
      await pointer(head, 'pointermove', { clientX: 310, clientY: 10 });
      await pointer(head, 'pointerup', { clientX: 310, clientY: 10 });

      expect(wrapper.find('.c-dashboard__placeholder').exists()).toBe(false);
      expect(wrapper.emitted('update:layout')).toBeUndefined();
    });

    it('takes a press that does not move for a click', async () => {
      const wrapper = mountDashboard({ editable: true });
      const head = wrapper.find('[data-dashboard-grip]').element;

      layOut();
      await pointer(head, 'pointerdown', { clientX: 10, clientY: 10 });
      await pointer(head, 'pointermove', { clientX: 12, clientY: 11 });
      await pointer(head, 'pointerup', { clientX: 12, clientY: 11 });

      expect(wrapper.find('.c-dashboard__placeholder').exists()).toBe(false);
      expect(wrapper.emitted('update:layout')).toBeUndefined();
    });

    it('leaves a block still while not editable', async () => {
      const wrapper = mountDashboard();
      const head = wrapper.find('.c-card__head').element;

      layOut();
      await pointer(head, 'pointerdown', { clientX: 10, clientY: 10 });
      await pointer(head, 'pointermove', { clientX: 310, clientY: 10 });
      await pointer(head, 'pointerup', { clientX: 310, clientY: 10 });

      expect(wrapper.emitted('update:layout')).toBeUndefined();
    });
  });
});
