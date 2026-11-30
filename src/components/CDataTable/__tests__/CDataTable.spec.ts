import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { h, nextTick, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import type { TableColumn } from '../../../types/table';
import Table from '../CDataTable.vue';

// Generic over the row, which mount cannot infer from loose props.
const CDataTable = Table as unknown as Component;

interface Bucket {
  id: string;
  name: string;
  size: number | null;
}

const ROWS: Bucket[] = [
  { id: 'a', name: 'Photos', size: 412 },
  { id: 'b', name: 'invoices', size: 19 },
  { id: 'c', name: 'Backups', size: null },
];

const COLUMNS: TableColumn<Bucket>[] = [
  { key: 'name', label: 'Bucket', sortable: true },
  {
    key: 'size',
    label: 'Size',
    type: 'number',
    align: 'right',
    sortable: true,
  },
  { key: 'actions', type: 'actions' },
];

function names(wrapper: ReturnType<typeof mount>): string[] {
  return wrapper.findAll('tbody tr').map((row) => row.find('td').text());
}

describe('CDataTable', () => {
  it('shows the values, or a cell slot named after the column', () => {
    const wrapper = mount(CDataTable, {
      props: { columns: COLUMNS, data: ROWS, rowKey: 'id' },
      slots: { 'cell-name': ({ row }: { row: Bucket }) => h('b', row.name) },
    });

    expect(wrapper.findAll('th').map((th) => th.text())).toEqual([
      'Bucket',
      'Size',
      '',
    ]);
    expect(wrapper.find('tbody b').text()).toBe('Photos');
    expect(wrapper.findAll('tbody tr')[1]?.findAll('td')[1]?.text()).toBe('19');
  });

  it('sorts none, ascending, descending, none, empty values last', async () => {
    const wrapper = mount(CDataTable, {
      props: {
        columns: COLUMNS,
        data: ROWS,
        rowKey: 'id',
        'onUpdate:sort': (sort: unknown) => wrapper.setProps({ sort } as never),
      },
    });
    const sizeHead = () => wrapper.findAll('th')[1];

    await sizeHead()?.find('button').trigger('click');
    expect(sizeHead()?.attributes('aria-sort')).toBe('ascending');
    expect(names(wrapper)).toEqual(['invoices', 'Photos', 'Backups']);

    await sizeHead()?.find('button').trigger('click');
    expect(names(wrapper)).toEqual(['Photos', 'invoices', 'Backups']);

    await sizeHead()?.find('button').trigger('click');
    expect(sizeHead()?.attributes('aria-sort')).toBe('none');
    expect(names(wrapper)).toEqual(['Photos', 'invoices', 'Backups']);
  });

  it('names the sort button by its heading, and keeps a help button out of it', () => {
    const wrapper = mount(CDataTable, {
      props: { columns: COLUMNS, data: ROWS, rowKey: 'id' },
      slots: {
        'head-size': () => ['Size ', h('button', { 'aria-label': 'Help' })],
      },
    });
    const head = wrapper.findAll('th')[1]!;
    const sort = head.get('.c-data-table__sort-button');

    // The column's label: the help button's name stays out of it.
    expect(sort.attributes('aria-label')).toBe('Size');
    expect(sort.find('[aria-label="Help"]').exists()).toBe(false);
    expect(head.find('button[aria-label="Help"]').exists()).toBe(true);
  });

  it('sorts text ignoring case, and leaves the order to the app with manualSort', () => {
    const sorted = mount(CDataTable, {
      props: {
        columns: COLUMNS,
        data: ROWS,
        rowKey: 'id',
        sort: { key: 'name', order: 'asc' },
      },
    });
    const manual = mount(CDataTable, {
      props: {
        columns: COLUMNS,
        data: ROWS,
        rowKey: 'id',
        sort: { key: 'name', order: 'asc' },
        manualSort: true,
      },
    });

    expect(names(sorted)).toEqual(['Backups', 'invoices', 'Photos']);
    expect(names(manual)).toEqual(['Photos', 'invoices', 'Backups']);
  });

  it('opens a clickable row, but not from a control or the actions cell', async () => {
    const onRowClick = vi.fn();
    const wrapper = mount(CDataTable, {
      props: {
        columns: COLUMNS,
        data: ROWS,
        rowKey: 'id',
        clickable: true,
        onRowClick,
      },
      slots: {
        'cell-size': () => h('button', 'Resize'),
        'cell-actions': () => h('button', 'Edit'),
      },
    });
    const row = wrapper.findAll('tbody tr')[0];

    // A click anywhere on the row opens it.
    await row?.findAll('td')[0]?.trigger('click');
    expect(onRowClick).toHaveBeenCalledTimes(1);

    // Not from a control, nor from the actions cell.
    await row?.findAll('td')[1]?.find('button').trigger('click');
    await row?.findAll('td')[2]?.trigger('click');
    expect(onRowClick).toHaveBeenCalledTimes(1);

    // The keyboard's way in: the lead column's text is a button; the row
    // itself takes no focus and claims no selection.
    const action = row!.get('td .c-data-table__row-action');

    expect(action.element.tagName).toBe('BUTTON');
    expect(action.text()).toBe('Photos');
    await action.trigger('click');
    expect(onRowClick).toHaveBeenCalledTimes(2);
    expect(row?.attributes('tabindex')).toBeUndefined();
    expect(row?.attributes('aria-selected')).toBeUndefined();
  });

  it('makes a row that leads somewhere a link, opened by the browser in a new tab', async () => {
    const wrapper = mount(CDataTable, {
      props: {
        columns: [
          { key: 'size', type: 'number' },
          ...COLUMNS.filter((column) => column.key !== 'size'),
        ] as TableColumn<Bucket>[],
        data: ROWS,
        rowKey: 'id',
        rowTo: (row: Bucket) => `/buckets/${row.id}`,
      },
    });
    const link = wrapper.get('tbody tr .c-data-table__row-action');

    // The lead column: the first with a heading, as the picker keeps it.
    expect(link.element.tagName).toBe('A');
    expect(link.attributes('href')).toBe('/buckets/a');
    expect(link.text()).toBe('Photos');

    // A ⌘/Ctrl click is left to the browser: a new tab.
    const event = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      metaKey: true,
    });

    link.element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it('resolves a row link from the page shown, and follows it as it changes', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { render: () => null } },
        { path: '/buckets', component: { render: () => null } },
      ],
    });
    const wrapper = mount(CDataTable, {
      props: {
        columns: COLUMNS,
        data: ROWS,
        rowKey: 'id',
        rowTo: (row: Bucket) => ({ query: { bucket: row.id } }),
      },
      global: { plugins: [router] },
    });

    await router.push('/buckets');
    await nextTick();

    expect(wrapper.get('.c-data-table__row-action').attributes('href')).toBe(
      '/buckets?bucket=a',
    );
  });

  it('keeps blank text last both ways, and turns a comparator around', () => {
    const rows = [
      { id: 'a', name: 'Photos', size: 2 },
      { id: 'b', name: '', size: 1 },
      { id: 'c', name: 'Backups', size: 3 },
    ];
    const columns: TableColumn<Bucket>[] = [
      { key: 'name', label: 'Bucket', sortable: true },
      {
        key: 'size',
        label: 'Size',
        sortable: (x: Bucket, y: Bucket) => (x.size ?? 0) - (y.size ?? 0),
      },
    ];
    const mountSorted = (key: string, order: 'asc' | 'desc') =>
      mount(CDataTable, {
        props: { columns, data: rows, rowKey: 'id', sort: { key, order } },
      });

    expect(names(mountSorted('name', 'desc'))).toEqual([
      'Photos',
      'Backups',
      '',
    ]);
    expect(names(mountSorted('size', 'desc'))).toEqual([
      'Backups',
      'Photos',
      '',
    ]);
  });

  it('sorts dates by time', () => {
    const rows = [
      { id: 'a', name: 'Mon', size: 1, at: new Date('2026-01-05') },
      { id: 'b', name: 'Thu', size: 1, at: new Date('2026-01-01') },
      { id: 'c', name: 'Wed', size: 1, at: new Date('2025-12-31') },
    ];
    const wrapper = mount(CDataTable, {
      props: {
        columns: [
          { key: 'name', label: 'Day' },
          { key: 'at', label: 'At', sortable: true, format: () => '' },
        ],
        data: rows,
        rowKey: 'id',
        sort: { key: 'at', order: 'asc' },
      },
    });

    expect(names(wrapper)).toEqual(['Wed', 'Thu', 'Mon']);
  });

  it('takes no click on the cells of the checkbox and the chevron', async () => {
    const onRowClick = vi.fn();
    const wrapper = mount(CDataTable, {
      props: {
        columns: COLUMNS,
        data: [{ id: 'eu west', name: 'Photos', size: 1 }],
        rowKey: 'id',
        clickable: true,
        checkable: true,
        onRowClick,
      },
      slots: { expanded: () => 'Detail' },
    });
    const cells = wrapper.findAll('tbody tr')[0]?.findAll('td');

    await cells?.[0]?.trigger('click');
    await cells?.[1]?.trigger('click');
    expect(onRowClick).not.toHaveBeenCalled();
    expect(
      wrapper.find('[aria-controls]').attributes('aria-controls'),
    ).not.toContain(' ');
  });

  it('is not clickable unless asked', () => {
    const wrapper = mount(CDataTable, {
      props: { columns: COLUMNS, data: ROWS, rowKey: 'id' },
    });

    expect(wrapper.find('tbody tr').attributes('tabindex')).toBeUndefined();
  });

  it('draws skeleton rows while loading, and keeps rows that are there', () => {
    const first = mount(CDataTable, {
      props: {
        columns: COLUMNS,
        data: [],
        rowKey: 'id',
        loading: true,
        skeletonRows: 3,
      },
    });
    const refresh = mount(CDataTable, {
      props: { columns: COLUMNS, data: ROWS, rowKey: 'id', loading: true },
    });

    expect(first.findAll('tbody tr')).toHaveLength(3);
    expect(first.find('th').text()).toBe('Bucket');
    expect(refresh.findAll('tbody tr')).toHaveLength(3);
    expect(refresh.find('table').attributes('aria-busy')).toBe('true');
  });

  it('dims a refresh under a spinner after the delay, the header live', async () => {
    vi.useFakeTimers();

    try {
      const wrapper = mount(CDataTable, {
        props: { columns: COLUMNS, data: ROWS, rowKey: 'id' },
      });
      const body = () => wrapper.find('tbody');

      await wrapper.setProps({ loading: true });

      expect(wrapper.find('table').attributes('aria-busy')).toBe('true');
      expect(wrapper.find('.c-loading-veil').exists()).toBe(false);
      expect(body().attributes('inert')).toBeUndefined();

      vi.advanceTimersByTime(200);
      await nextTick();

      expect(names(wrapper)).toEqual(['Photos', 'invoices', 'Backups']);
      expect(body().attributes('inert')).toBeDefined();
      expect(body().classes()).toContain('c-data-table__body--busy');
      expect(wrapper.find('thead').attributes('inert')).toBeUndefined();
      expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
      expect(wrapper.find('[role="status"]').text()).toBe('Loading');
      // The spinner stands over the rows, outside the scrolling table.
      expect(wrapper.find('.c-data-table__busy .c-loading-veil').exists()).toBe(
        true,
      );
      expect(wrapper.find('table .c-loading-veil').exists()).toBe(false);

      await wrapper.setProps({ loading: false });
      vi.advanceTimersByTime(300);
      await nextTick();

      expect(wrapper.find('.c-loading-veil').exists()).toBe(false);
      expect(body().attributes('inert')).toBeUndefined();
      expect(wrapper.find('[role="status"]').text()).toBe('');
    } finally {
      vi.useRealTimers();
    }
  });

  it('holds the focus through a refresh that replaces the rows', async () => {
    vi.useFakeTimers();

    try {
      const wrapper = mount(CDataTable, {
        attachTo: document.body,
        props: {
          columns: COLUMNS,
          data: ROWS,
          rowKey: 'id',
          clickable: true,
        },
      });
      const root = wrapper.find('.c-data-table').element as HTMLElement;

      (
        wrapper.find('tbody tr .c-data-table__row-action')
          .element as HTMLElement
      ).focus();
      await wrapper.setProps({ loading: true });
      vi.advanceTimersByTime(200);
      await nextTick();

      expect(document.activeElement).toBe(root);

      await wrapper.setProps({
        data: [{ id: 'z', name: 'Logs', size: 1 }],
        loading: false,
      });
      vi.advanceTimersByTime(300);
      await nextTick();
      await nextTick();

      // The focused row is gone: the table keeps the focus, not the page.
      expect(document.activeElement).toBe(root);
      wrapper.unmount();
    } finally {
      vi.useRealTimers();
    }
  });

  it('never flashes the spinner for a fast refresh', async () => {
    vi.useFakeTimers();

    try {
      const wrapper = mount(CDataTable, {
        props: { columns: COLUMNS, data: ROWS, rowKey: 'id' },
      });

      await wrapper.setProps({ loading: true });
      vi.advanceTimersByTime(120);
      await wrapper.setProps({ loading: false });
      vi.advanceTimersByTime(500);
      await nextTick();

      expect(wrapper.find('.c-loading-veil').exists()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('reads out its own loading label, and draws no spinner on a first load', async () => {
    vi.useFakeTimers();

    try {
      const refresh = mount(CDataTable, {
        props: {
          columns: COLUMNS,
          data: ROWS,
          rowKey: 'id',
          loading: true,
          loadingLabel: 'Refreshing buckets',
        },
      });
      const first = mount(CDataTable, {
        props: { columns: COLUMNS, data: [], rowKey: 'id', loading: true },
      });

      vi.advanceTimersByTime(500);
      await nextTick();

      expect(refresh.find('[role="status"]').text()).toBe('Refreshing buckets');
      expect(first.find('.c-loading-veil').exists()).toBe(false);
      expect(first.findAll('tbody tr').length).toBeGreaterThan(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it('tells empty from nothing matching, and offers to retry an error', async () => {
    const empty = mount(CDataTable, {
      props: { columns: COLUMNS, data: [], rowKey: 'id' },
    });
    const filtered = mount(CDataTable, {
      props: { columns: COLUMNS, data: [], rowKey: 'id', filtered: true },
    });
    const failed = mount(CDataTable, {
      props: {
        columns: COLUMNS,
        data: ROWS,
        rowKey: 'id',
        error: 'Timed out.',
      },
    });

    expect(empty.text()).toContain('Nothing here yet');
    expect(filtered.text()).toContain('Nothing matches the filters');
    expect(failed.text()).toContain('Timed out.');

    await failed.get('.c-result button').trigger('click');
    expect(failed.emitted('retry')).toHaveLength(1);
  });

  it('takes an empty error text for no error', () => {
    const wrapper = mount(CDataTable, {
      props: { columns: COLUMNS, data: ROWS, rowKey: 'id', error: '' },
    });

    expect(wrapper.find('.c-result').exists()).toBe(false);
    expect(wrapper.findAll('tbody tr')).toHaveLength(ROWS.length);
  });

  it('says what its labels are told', () => {
    const states = (props: Record<string, unknown>) =>
      mount(CDataTable, {
        props: {
          columns: COLUMNS,
          rowKey: 'id',
          errorTitle: 'Cannot read the buckets',
          retryText: 'Read again',
          emptyText: 'No buckets yet',
          noMatchText: 'No bucket matches',
          noMatchDescription: 'Clear the filters.',
          ...props,
        },
      }).text();

    expect(states({ data: [], error: true })).toContain(
      'Cannot read the buckets',
    );
    expect(states({ data: [], error: true })).toContain('Read again');
    expect(states({ data: [] })).toContain('No buckets yet');
    expect(states({ data: [], filtered: true })).toContain('No bucket matches');
    expect(states({ data: [], filtered: true })).toContain(
      'Clear the filters.',
    );

    const table = mount(CDataTable, {
      props: {
        columns: COLUMNS,
        data: ROWS.slice(0, 1),
        rowKey: 'id',
        rowLabel: (row: Bucket) => row.name,
        checkable: true,
        expandedRowKeys: [],
        selectAllLabel: 'Tick every bucket',
        selectRowLabel: (name: string) => `Tick ${name}`,
        openRowLabel: (name: string) => `Show ${name}`,
        closeRowLabel: (name: string) => `Hide ${name}`,
        expandColumnLabel: 'More',
      },
      slots: { expanded: '<p>Details</p>' },
    });
    const labels = table
      .findAll('[aria-label], input')
      .map(
        (each) =>
          each.attributes('aria-label') ??
          each.element.closest('label')?.textContent?.trim(),
      );

    expect(table.text()).toContain('More');
    expect(labels.join('|')).toContain('Tick every bucket');
    expect(labels.join('|')).toContain(`Tick ${ROWS[0]!.name}`);
    expect(labels.join('|')).toContain(`Show ${ROWS[0]!.name}`);
  });

  it('takes a state of the app’s own', () => {
    const wrapper = mount(CDataTable, {
      props: { columns: COLUMNS, data: [], rowKey: 'id' },
      slots: { empty: '<p class="own">No buckets yet</p>' },
    });

    expect(wrapper.find('.own').text()).toBe('No buckets yet');
  });

  it('leaves hidden columns out', () => {
    const wrapper = mount(CDataTable, {
      props: {
        columns: [...COLUMNS.slice(0, 1), { ...COLUMNS[1]!, hidden: true }],
        data: ROWS,
        rowKey: 'id',
      },
    });

    expect(wrapper.findAll('th')).toHaveLength(1);
  });

  it('opens a row from its chevron and from a control in a cell', async () => {
    const wrapper = mount(CDataTable, {
      props: {
        columns: COLUMNS,
        data: ROWS,
        rowKey: 'id',
        rowLabel: (row: Bucket) => row.name,
        'onUpdate:expandedRowKeys': (expandedRowKeys: unknown) =>
          wrapper.setProps({ expandedRowKeys } as never),
      },
      slots: {
        expanded: ({ row }: { row: Bucket }) =>
          h('p', `Details of ${row.name}`),
        'cell-actions': ({ toggleExpanded }: { toggleExpanded: () => void }) =>
          h('button', { class: 'edit', onClick: toggleExpanded }, 'Edit'),
      },
      global: { stubs: { transition: false } },
    });
    const chevron = wrapper.get('[aria-label="Open Photos"]');

    expect(chevron.attributes('aria-expanded')).toBe('false');

    await chevron.trigger('click');
    expect(wrapper.emitted('update:expandedRowKeys')?.at(-1)).toEqual([['a']]);
    expect(wrapper.text()).toContain('Details of Photos');

    await wrapper.findAll('.edit')[1]?.trigger('click');
    expect(wrapper.emitted('update:expandedRowKeys')?.at(-1)).toEqual([
      ['a', 'b'],
    ]);
  });

  it('keeps one row open with single', async () => {
    const wrapper = mount(CDataTable, {
      props: {
        columns: COLUMNS,
        data: ROWS,
        rowKey: 'id',
        single: true,
        expandedRowKeys: ['a'],
      },
      slots: { expanded: '<p>Details</p>' },
    });

    await wrapper.findAll('.c-data-table__expand')[1]?.trigger('click');
    expect(wrapper.emitted('update:expandedRowKeys')?.at(-1)).toEqual([['b']]);
  });

  it('selects rows, and all shown rows from the header, skipping the ones it may not', async () => {
    const wrapper = mount(CDataTable, {
      props: {
        columns: COLUMNS,
        data: ROWS,
        rowKey: 'id',
        checkable: true,
        checkedRowKeys: ['z'],
        rowCheckable: (row: Bucket) => row.id !== 'c',
        'onUpdate:checkedRowKeys': (checkedRowKeys: unknown) =>
          wrapper.setProps({ checkedRowKeys } as never),
      },
    });
    const boxes = wrapper.findAll('input[type="checkbox"]');

    expect(boxes).toHaveLength(4);
    expect(boxes[3]?.attributes('disabled')).toBeDefined();

    await boxes[0]?.setValue(true);
    expect(wrapper.emitted('update:checkedRowKeys')?.at(-1)).toEqual([
      ['z', 'a', 'b'],
    ]);

    await wrapper.findAll('input[type="checkbox"]')[1]?.setValue(false);
    expect(wrapper.emitted('update:checkedRowKeys')?.at(-1)).toEqual([
      ['z', 'b'],
    ]);
  });

  it('offers no header checkbox for rows an error hides', () => {
    const wrapper = mount(CDataTable, {
      props: {
        columns: COLUMNS,
        data: ROWS,
        rowKey: 'id',
        checkable: true,
        checkedRowKeys: ['a', 'b', 'c'],
        error: 'Timeout',
      },
    });
    const all = wrapper.find('thead input[type="checkbox"]');

    expect((all.element as HTMLInputElement).checked).toBe(false);
    expect(all.attributes('disabled')).toBeDefined();
  });

  it('sets its own density', () => {
    const wrapper = mount(CDataTable, {
      props: { columns: COLUMNS, data: ROWS, rowKey: 'id', density: 'compact' },
    });

    expect(wrapper.attributes('data-density')).toBe('compact');
  });

  describe('more rows', () => {
    const observed: {
      callback: IntersectionObserverCallback;
      target?: Element;
    }[] = [];

    class FakeObserver {
      entry: (typeof observed)[number];

      constructor(callback: IntersectionObserverCallback) {
        this.entry = { callback };
        observed.push(this.entry);
      }

      observe(target: Element): void {
        this.entry.target = target;
      }

      disconnect(): void {
        observed.splice(observed.indexOf(this.entry), 1);
      }
    }

    function reachEnd(): void {
      observed.forEach(({ callback, target }) =>
        callback(
          [{ isIntersecting: true, target } as IntersectionObserverEntry],
          {} as IntersectionObserver,
        ),
      );
    }

    it('asks for more near the end, not while they come', async () => {
      vi.stubGlobal('IntersectionObserver', FakeObserver);
      const onLoadMore = vi.fn();
      const wrapper = mount(CDataTable, {
        props: {
          columns: COLUMNS,
          data: ROWS,
          rowKey: 'id',
          hasMore: true,
          onLoadMore,
        },
      });

      await wrapper.vm.$nextTick();
      reachEnd();
      expect(onLoadMore).toHaveBeenCalledTimes(1);

      await wrapper.setProps({ loadingMore: true });
      reachEnd();
      expect(onLoadMore).toHaveBeenCalledTimes(1);
      expect(wrapper.findAll('tbody[aria-hidden="true"] tr')).toHaveLength(3);
      expect(wrapper.find('table').attributes('aria-busy')).toBe('true');

      await wrapper.setProps({ loadingMore: false, hasMore: false });
      reachEnd();
      expect(onLoadMore).toHaveBeenCalledTimes(1);
      expect(wrapper.find('.c-data-table__sentinel').exists()).toBe(false);
      vi.unstubAllGlobals();
    });

    it('never asks for more while the rows are reloaded', async () => {
      vi.stubGlobal('IntersectionObserver', FakeObserver);
      const onLoadMore = vi.fn();

      mount(CDataTable, {
        props: {
          columns: COLUMNS,
          data: ROWS,
          rowKey: 'id',
          hasMore: true,
          loading: true,
          onLoadMore,
        },
      });
      reachEnd();
      expect(onLoadMore).not.toHaveBeenCalled();
      vi.unstubAllGlobals();
    });

    it('never asks for more on an error', async () => {
      vi.stubGlobal('IntersectionObserver', FakeObserver);
      const onLoadMore = vi.fn();

      mount(CDataTable, {
        props: {
          columns: COLUMNS,
          data: ROWS,
          rowKey: 'id',
          hasMore: true,
          error: true,
          onLoadMore,
        },
      });
      reachEnd();
      expect(onLoadMore).not.toHaveBeenCalled();
      vi.unstubAllGlobals();
    });
  });
});
