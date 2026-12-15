import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import type { TableColumn } from '../../../types/table';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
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

  it('takes columns with no row type for rows an interface describes', () => {
    // Type-checked by `yarn lint:types`: an interface has no index
    // signature, so a default of `Record<string, unknown>` refused it.
    const loose: TableColumn[] = [{ key: 'name', label: 'Bucket' }];
    const columns: TableColumn<Bucket>[] = loose;
    const wrapper = mount(CDataTable, {
      props: { columns, data: ROWS, rowKey: 'id' },
    });

    expect(names(wrapper)).toEqual(['Photos', 'invoices', 'Backups']);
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
        'head-size': () => h('button', { 'aria-label': 'Help' }),
      },
    });
    const head = wrapper.findAll('th')[1]!;
    const sort = head.get('.c-data-table__sort-button');

    // Its text is the label, its name with it: the help button's name
    // stays out of it.
    expect(sort.text()).toBe('Size');
    expect(sort.attributes('aria-label')).toBeUndefined();
    expect(sort.find('[aria-label="Help"]').exists()).toBe(false);
    expect(head.find('button[aria-label="Help"]').exists()).toBe(true);
    // The sort state is the heading's, read once with it.
    expect(head.attributes('aria-sort')).toBe('none');
  });

  it('keeps the label beside what #head-<key> draws, read once', () => {
    const columns: TableColumn<Bucket>[] = [
      { key: 'name', label: 'Bucket' },
      { key: 'size', label: 'Size', sortable: true },
    ];
    const wrapper = mount(CDataTable, {
      props: { columns, data: ROWS, rowKey: 'id' },
      slots: {
        'head-name': () => h('i', 'beta'),
        'head-size': () => h('button', { 'aria-label': 'Help' }),
      },
    });
    const [name, size] = wrapper.findAll('th');

    // The label, then the slot, a word apart.
    expect(name!.text()).toBe('Bucket beta');
    expect(name!.find('i').exists()).toBe(true);

    // A sortable heading: the label is its button's text, shown once and
    // never hidden from a screen reader; the help button is beside it.
    const sort = size!.get('.c-data-table__sort-button');

    expect(size!.text()).toBe('Size');
    expect(sort.text()).toBe('Size');
    expect(sort.attributes('aria-label')).toBeUndefined();
    expect(size!.find('[aria-hidden="true"]:not(.c-icon)').exists()).toBe(
      false,
    );
    expect(sort.find('button').exists()).toBe(false);
    expect(size!.find('button[aria-label="Help"]').exists()).toBe(true);
  });

  it('points no name at a heading a sortable column without a label never draws, and says so once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const columns: TableColumn<Bucket>[] = [
      { key: 'name', label: 'Bucket' },
      { key: 'size', sortable: true, resizable: true },
    ];
    const wrapper = mount(CDataTable, {
      props: { columns, data: ROWS, rowKey: 'id' },
    });
    const size = wrapper.findAll('th')[1]!;

    expect(size.attributes('aria-labelledby')).toBeUndefined();
    expect(
      size.get('.c-data-table__sort-button').attributes('aria-labelledby'),
    ).toBeUndefined();

    // Columns given again, the same key: the warning is not repeated.
    await wrapper.setProps({ columns: [...columns] });

    const said = warn.mock.calls
      .map((call) => String(call[0]))
      .filter((text) => text.includes('needs a label'));

    expect(said).toHaveLength(1);
    expect(said[0]).toContain('"size"');
    warn.mockRestore();
    wrapper.unmount();
  });

  it('names a sortable column without a label by what #head-<key> draws, and does not warn', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(CDataTable, {
      props: {
        columns: [
          { key: 'name', label: 'Bucket' },
          { key: 'size', sortable: true, resizable: true },
        ],
        data: ROWS,
        rowKey: 'id',
      },
      slots: { 'head-size': () => 'Size' },
    });
    const size = wrapper.findAll('th')[1]!;
    const id = size.get('.c-data-table__sort-label').attributes('id');

    expect(size.attributes('aria-labelledby')).toBe(id);
    expect(
      size.get('.c-data-table__sort-button').attributes('aria-labelledby'),
    ).toBe(id);
    expect(
      warn.mock.calls.some((call) => String(call[0]).includes('needs a label')),
    ).toBe(false);
    warn.mockRestore();
    wrapper.unmount();
  });

  it('shows a muted dash for an empty value, not for 0 or false', () => {
    interface Item {
      id: string;
      value: unknown;
    }

    const rows: Item[] = [
      { id: 'null', value: null },
      { id: 'undefined', value: undefined },
      { id: 'empty', value: '' },
      { id: 'zero', value: 0 },
      { id: 'false', value: false },
    ];
    const columns: TableColumn<Item>[] = [
      { key: 'id', label: 'Id' },
      { key: 'value', label: 'Value' },
      // `format` gets an empty value too: what it says is the text.
      { key: 'formatted', label: 'Formatted', format: (_, row) => row.id },
    ];
    const wrapper = mount(CDataTable, {
      props: { columns, data: rows, rowKey: 'id' },
    });
    const cells = wrapper
      .findAll('tbody tr')
      .map((row) => row.findAll('td')[1]!);

    cells.slice(0, 3).forEach((cell) => {
      expect(cell.get('.c-no-value [aria-hidden="true"]').text()).toBe('—');
      expect(cell.get('.c-no-value .c-visually-hidden').text()).toBe(
        'No value',
      );
    });
    expect(cells[3]!.text()).toBe('0');
    expect(cells[4]!.text()).toBe('false');
    expect(
      wrapper.findAll('tbody tr td:nth-child(3) .c-no-value'),
    ).toHaveLength(0);
  });

  it('shows a dash when format gives no text, and leaves an empty cell to its slot', () => {
    const columns: TableColumn<Bucket>[] = [
      { key: 'name', label: 'Bucket', format: () => '' },
      { key: 'size', label: 'Size' },
    ];
    const wrapper = mount(CDataTable, {
      props: { columns, data: ROWS, rowKey: 'id' },
      slots: { 'cell-size': ({ value }: { value: unknown }) => String(value) },
    });

    expect(wrapper.findAll('tbody tr td:first-child .c-no-value')).toHaveLength(
      3,
    );
    expect(
      wrapper.findAll('tbody tr td:nth-child(2) .c-no-value'),
    ).toHaveLength(0);
    expect(wrapper.findAll('tbody tr')[2]?.findAll('td')[1]?.text()).toBe(
      'null',
    );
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

    // The blank name is drawn as a dash, "No value" to a screen reader.
    expect(names(mountSorted('name', 'desc'))).toEqual([
      'Photos',
      'Backups',
      '—No value',
    ]);
    expect(names(mountSorted('size', 'desc'))).toEqual([
      'Backups',
      'Photos',
      '—No value',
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

  it('sets a skeleton bar in its cell’s line, so it takes the column’s alignment', () => {
    const wrapper = mount(CDataTable, {
      props: {
        columns: [
          { key: 'name', label: 'Bucket' },
          { key: 'size', label: 'Size', align: 'right' },
          { key: 'city', label: 'City', align: 'center' },
          { key: 'actions', type: 'actions' },
        ],
        data: [],
        rowKey: 'id',
        loading: true,
        skeletonRows: 1,
      },
    });
    const cells = wrapper.findAll('tbody td');

    expect(
      cells.map((cell) =>
        cell.classes().find((name) => /--(left|right|center)$/.test(name)),
      ),
    ).toEqual([
      'c-data-table__cell--left',
      'c-data-table__cell--right',
      'c-data-table__cell--center',
      'c-data-table__cell--right',
    ]);

    // In the cell's line, as wide as its bar, which fills it: the cell's
    // text-align places it.
    for (const cell of cells) {
      const line = cell.find('.c-data-table__skeleton');

      expect(line.find('.c-skeleton').exists()).toBe(true);
      expect((line.element as HTMLElement).style.width).not.toBe('');
      expect(
        (line.find('.c-skeleton__shape').element as HTMLElement).style.width,
      ).toBe('');
    }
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

  describe('column widths', () => {
    // jsdom lays nothing out: a cell is as wide as its `width` says, the
    // frame 600 px.
    const box = (width: number) => ({ width }) as DOMRect;

    beforeEach(() => {
      vi.spyOn(
        HTMLElement.prototype,
        'getBoundingClientRect',
      ).mockImplementation(function (this: HTMLElement) {
        const width = this.style.width;

        return box(
          width.endsWith('rem')
            ? parseFloat(width) * 16
            : parseFloat(width) || 100,
        );
      });
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(
        600,
      );
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    const RESIZABLE: TableColumn<Bucket>[] = [
      {
        key: 'name',
        label: 'Bucket',
        sortable: true,
        resizable: true,
        width: 200,
        minWidth: 120,
        maxWidth: 260,
      },
      { key: 'size', label: 'Size', resizable: true },
      { key: 'actions', type: 'actions' },
    ];

    function mountResizable(props: Record<string, unknown> = {}) {
      const wrapper = mount(CDataTable, {
        attachTo: document.body,
        props: {
          columns: RESIZABLE,
          data: ROWS,
          rowKey: 'id',
          'onUpdate:columnWidths': (columnWidths: unknown) =>
            wrapper.setProps({ columnWidths } as never),
          ...props,
        },
      });

      return wrapper;
    }

    const handles = (wrapper: ReturnType<typeof mount>) =>
      wrapper.findAll('[role="separator"]');

    it('gives a resizable column a handle named after it, its heading named by its label alone', async () => {
      const wrapper = mountResizable();

      await nextTick();

      const [name, size] = handles(wrapper);

      expect(handles(wrapper)).toHaveLength(2);
      expect(name!.attributes()).toMatchObject({
        'aria-orientation': 'vertical',
        'aria-label': 'Resize Bucket',
        'aria-valuenow': '200',
        'aria-valuemin': '120',
        'aria-valuemax': '260',
        tabindex: '0',
      });
      // No `maxWidth`: as wide as the frame; no `minWidth`: 48 px.
      expect(size!.attributes('aria-valuemin')).toBe('48');
      expect(size!.attributes('aria-valuemax')).toBe('600');

      // The handle's name stays out of the heading's.
      const heads = wrapper.findAll('th');
      const nameOf = (th: (typeof heads)[number]) =>
        th
          .attributes('aria-labelledby')!
          .split(' ')
          .map((id) => document.getElementById(id)?.textContent?.trim())
          .join(' ');

      expect(nameOf(heads[0]!)).toBe('Bucket');
      expect(nameOf(heads[1]!)).toBe('Size');
      expect(heads[2]!.attributes('aria-labelledby')).toBeUndefined();
      wrapper.unmount();
    });

    it('moves the edge with the arrow keys, within minWidth and maxWidth', async () => {
      const wrapper = mountResizable();
      const handle = () => handles(wrapper)[0]!;
      const head = () => wrapper.findAll('th')[0]!;

      await handle().trigger('keydown', { key: 'ArrowRight' });
      expect(wrapper.emitted('update:columnWidths')?.at(-1)).toEqual([
        { name: 216 },
      ]);
      expect(head().attributes('style')).toContain('width: 216px');
      await nextTick();
      expect(handle().attributes('aria-valuenow')).toBe('216');

      // Never past maxWidth (260), nor under minWidth (120).
      for (let press = 0; press < 5; press++) {
        await handle().trigger('keydown', { key: 'ArrowRight' });
      }
      expect(wrapper.emitted('update:columnWidths')?.at(-1)).toEqual([
        { name: 260 },
      ]);

      for (let press = 0; press < 12; press++) {
        await handle().trigger('keydown', { key: 'ArrowLeft' });
      }
      expect(wrapper.emitted('update:columnWidths')?.at(-1)).toEqual([
        { name: 120 },
      ]);

      // Other keys are not its.
      const count = wrapper.emitted('update:columnWidths')!.length;

      await handle().trigger('keydown', { key: 'Enter' });
      expect(wrapper.emitted('update:columnWidths')).toHaveLength(count);
      wrapper.unmount();
    });

    it('follows a drag of the handle, clamped, and only while it is held', async () => {
      const wrapper = mountResizable();
      const handle = handles(wrapper)[0]!;
      // test-utils cannot set `button` on a PointerEvent: sent as is.
      const pointer = async (type: string, init: PointerEventInit = {}) => {
        handle.element.dispatchEvent(
          new PointerEvent(type, { bubbles: true, button: 0, ...init }),
        );
        await nextTick();
      };

      await pointer('pointerdown', { clientX: 300 });
      expect(wrapper.classes()).toContain('c-data-table--resizing');
      expect(handle.classes()).toContain('c-data-table__resize--dragging');

      await pointer('pointermove', { clientX: 330 });
      expect(wrapper.emitted('update:columnWidths')?.at(-1)).toEqual([
        { name: 230 },
      ]);

      // Past maxWidth: held at it.
      await pointer('pointermove', { clientX: 500 });
      expect(wrapper.emitted('update:columnWidths')?.at(-1)).toEqual([
        { name: 260 },
      ]);

      await pointer('pointerup');
      expect(wrapper.classes()).not.toContain('c-data-table--resizing');

      const count = wrapper.emitted('update:columnWidths')!.length;

      await pointer('pointermove', { clientX: 200 });
      expect(wrapper.emitted('update:columnWidths')).toHaveLength(count);

      // Only the primary button drags.
      await pointer('pointerdown', { button: 2, clientX: 300 });
      await pointer('pointermove', { clientX: 250 });
      expect(wrapper.emitted('update:columnWidths')).toHaveLength(count);
      wrapper.unmount();
    });

    it('takes Home and End to the narrowest and the widest', async () => {
      const wrapper = mountResizable();
      const handle = handles(wrapper)[0]!;

      await handle.trigger('keydown', { key: 'End' });
      expect(wrapper.emitted('update:columnWidths')?.at(-1)).toEqual([
        { name: 260 },
      ]);

      await handle.trigger('keydown', { key: 'Home' });
      expect(wrapper.emitted('update:columnWidths')?.at(-1)).toEqual([
        { name: 120 },
      ]);
      wrapper.unmount();
    });

    it('goes on over the next heading’s left padding, a drag there resizing the column before it', async () => {
      const wrapper = mountResizable();
      const heads = wrapper.findAll('th');

      // Bucket's tail is in Size's heading, Size's in the actions'.
      expect(heads[0]!.find('.c-data-table__resize-tail').exists()).toBe(false);

      const tail = heads[1]!.get('.c-data-table__resize-tail');

      expect(tail.attributes('aria-hidden')).toBe('true');
      expect(heads[2]!.find('.c-data-table__resize-tail').exists()).toBe(true);

      tail.element.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          button: 0,
          clientX: 300,
        }),
      );
      await nextTick();
      expect(handles(wrapper)[0]!.classes()).toContain(
        'c-data-table__resize--dragging',
      );

      tail.element.dispatchEvent(
        new PointerEvent('pointermove', { bubbles: true, clientX: 320 }),
      );
      tail.element.dispatchEvent(
        new PointerEvent('pointerup', { bubbles: true }),
      );
      await nextTick();
      expect(wrapper.emitted('update:columnWidths')?.at(-1)).toEqual([
        { name: 220 },
      ]);
      expect(handles(wrapper)[0]!.classes()).not.toContain(
        'c-data-table__resize--dragging',
      );
      wrapper.unmount();
    });

    it('lets a sticky column’s handle reach over the next heading itself', () => {
      const wrapper = mountResizable({
        columns: RESIZABLE.map((column) =>
          column.key === 'name' ? { ...column, sticky: 'start' } : column,
        ),
      });

      expect(
        wrapper.findAll('th')[1]!.find('.c-data-table__resize-tail').exists(),
      ).toBe(false);
      wrapper.unmount();
    });

    it('opens at the widths given, over each column’s width, and widens the table with them', () => {
      const wrapper = mountResizable({
        columnWidths: { name: 240, size: 180, actions: 500 },
      });
      const heads = wrapper.findAll('th');

      expect(heads[0]!.attributes('style')).toContain('width: 240px');
      expect(heads[1]!.attributes('style')).toContain('width: 180px');
      // Not resizable: a width given for it is not used.
      expect(heads[2]!.attributes('style') ?? '').not.toContain('500px');
      // jsdom orders the terms of a calc() its own way.
      const minWidth = wrapper.find('table').attributes('style');

      ['240px', '180px', '6rem'].forEach((term) =>
        expect(minWidth).toContain(term),
      );
      wrapper.unmount();
    });

    it('keeps a hidden column’s width for when it is shown again', async () => {
      const wrapper = mountResizable({ columnWidths: { size: 180 } });

      await wrapper.setProps({
        columns: RESIZABLE.map((column) =>
          column.key === 'size' ? { ...column, hidden: true } : column,
        ),
      });
      expect(wrapper.findAll('th')).toHaveLength(2);

      await wrapper.setProps({ columns: RESIZABLE });
      expect(wrapper.findAll('th')[1]!.attributes('style')).toContain(
        'width: 180px',
      );
      wrapper.unmount();
    });

    it('takes a resize name of the app’s own, and a handle with checkboxes and a sticky column', async () => {
      const wrapper = mountResizable({
        checkable: true,
        columns: RESIZABLE.map((column) =>
          column.key === 'name' ? { ...column, sticky: 'start' } : column,
        ),
        resizeColumnLabel: (label: string) => `Width of ${label}`,
      });
      const head = wrapper.findAll('th')[1]!;

      expect(head.classes()).toContain('c-data-table__cell--sticky-start');
      expect(head.get('[role="separator"]').attributes('aria-label')).toBe(
        'Width of Bucket',
      );

      await head.get('[role="separator"]').trigger('keydown', {
        key: 'ArrowLeft',
      });
      expect(wrapper.emitted('update:columnWidths')?.at(-1)).toEqual([
        { name: 184 },
      ]);
      wrapper.unmount();
    });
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

  describe('context menu', () => {
    const MENU = [
      { key: 'rename', label: 'Rename' },
      { type: 'divider' as const },
      { key: 'delete', label: 'Delete', danger: true },
    ];

    let wrapper: ReturnType<typeof mount> | undefined;

    afterEach(() => {
      wrapper?.unmount();
      wrapper = undefined;
      document.body.innerHTML = '';
    });

    async function settle(): Promise<void> {
      await flushPromises();
      await nextTick();
      await flushPromises();
    }

    function mountMenu(
      props: Record<string, unknown> = {},
      slots: Record<string, unknown> = {},
    ) {
      wrapper = mount(CDataTable, {
        attachTo: document.body,
        props: {
          columns: COLUMNS,
          data: ROWS,
          rowKey: 'id',
          rowLabel: (row: Bucket) => row.name,
          rowContextMenu: () => MENU,
          ...props,
        },
        slots,
      });

      return wrapper;
    }

    const menu = () => document.querySelector<HTMLElement>('[role="menu"]');

    function rightClick(target: Element): MouseEvent {
      const event = new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        clientX: 40,
        clientY: 30,
      });

      target.dispatchEvent(event);

      return event;
    }

    function press(target: Element, key: string, shiftKey = false) {
      const event = new KeyboardEvent('keydown', {
        key,
        shiftKey,
        bubbles: true,
        cancelable: true,
      });

      target.dispatchEvent(event);

      return event;
    }

    it('opens at a right-click on a row, named after it, and says which command for which row', async () => {
      const table = mountMenu();
      const row = table.findAll('tbody tr')[1]!;
      const event = rightClick(row.find('td').element);

      await settle();

      expect(event.defaultPrevented).toBe(true);
      expect(menu()?.getAttribute('aria-label')).toBe('invoices');
      expect(
        [...menu()!.querySelectorAll('[role="menuitem"]')].map((item) =>
          item.textContent?.trim(),
        ),
      ).toEqual(['Rename', 'Delete']);
      expect(row.classes()).toContain('c-data-table__row--menu');

      menu()!.querySelector<HTMLElement>('[data-key="delete"]')!.click();
      await settle();

      expect(table.emitted('context-menu-select')).toEqual([
        ['delete', ROWS[1]],
      ]);
      expect(menu()).toBeNull();
      expect(row.classes()).not.toContain('c-data-table__row--menu');
    });

    it('leaves the browser’s own menu on a row with no commands, and in a field', async () => {
      const table = mountMenu(
        {
          rowContextMenu: (row: Bucket) => (row.id === 'a' ? [] : MENU),
        },
        {
          'cell-name': ({ row }: { row: Bucket }) =>
            h('input', { 'aria-label': `Name of ${row.name}` }),
        },
      );
      const rows = table.findAll('tbody tr');

      expect(
        rightClick(rows[0]!.findAll('td')[1]!.element).defaultPrevented,
      ).toBe(false);
      expect(rightClick(rows[1]!.find('input').element).defaultPrevented).toBe(
        false,
      );
      expect(
        press(rows[1]!.find('input').element, 'F10', true).defaultPrevented,
      ).toBe(false);
      await settle();

      expect(menu()).toBeNull();
    });

    it.each([
      ['the menu key', 'ContextMenu', false],
      ['Shift + F10', 'F10', true],
    ])(
      'opens from %s on a control in the row; Esc gives the focus back',
      async (_, key, shift) => {
        const table = mountMenu({ checkable: true });
        const box = table
          .findAll('tbody tr')[2]!
          .find<HTMLInputElement>('input[type="checkbox"]').element;

        box.focus();

        expect(press(box, key, shift).defaultPrevented).toBe(true);
        await settle();

        expect(menu()?.getAttribute('aria-label')).toBe('Backups');
        expect(menu()!.contains(document.activeElement)).toBe(true);

        press(document.activeElement!, 'Escape');
        await settle();

        expect(menu()).toBeNull();
        expect(document.activeElement).toBe(box);
      },
    );

    it('acts on the row pressed, leaving the checked rows as they are', async () => {
      const table = mountMenu({ checkable: true, checkedRowKeys: ['a', 'c'] });

      rightClick(table.findAll('tbody tr')[1]!.findAll('td')[1]!.element);
      await settle();
      menu()!.querySelector<HTMLElement>('[data-key="rename"]')!.click();
      await settle();

      expect(table.emitted('context-menu-select')).toEqual([
        ['rename', ROWS[1]],
      ]);
      expect(table.emitted('update:checkedRowKeys')).toBeUndefined();
    });

    it('closes when its row goes away', async () => {
      const table = mountMenu();

      rightClick(table.findAll('tbody tr')[1]!.find('td').element);
      await settle();
      expect(menu()).not.toBeNull();

      await table.setProps({ data: [ROWS[0], ROWS[2]] });
      await settle();

      expect(menu()).toBeNull();
    });

    it('closes, its row no longer lit, when `row-context-menu` goes', async () => {
      const table = mountMenu();
      const row = table.findAll('tbody tr')[1]!;

      rightClick(row.find('td').element);
      await settle();
      expect(row.classes()).toContain('c-data-table__row--menu');

      await table.setProps({ rowContextMenu: undefined });
      await settle();

      expect(menu()).toBeNull();
      expect(row.classes()).not.toContain('c-data-table__row--menu');
    });

    it('has no menu without `row-context-menu`', async () => {
      const table = mountMenu({ rowContextMenu: undefined });

      expect(rightClick(table.find('tbody td').element).defaultPrevented).toBe(
        false,
      );
      await settle();
      expect(menu()).toBeNull();
    });
  });

  describe('virtual rows', () => {
    // jsdom lays nothing out: a drawn row is 40 px tall at its place in
    // the list, the frame 200 px.
    const ROW = 40;
    const MANY = Array.from({ length: 1000 }, (_, i) => ({
      id: `b${i}`,
      name: `Bucket ${i}`,
      size: i,
    }));

    beforeEach(() => {
      vi.spyOn(
        HTMLElement.prototype,
        'getBoundingClientRect',
      ).mockImplementation(function (this: HTMLElement) {
        const index = Number(this.getAttribute('aria-rowindex')) - 2;
        const top = index >= 0 ? index * ROW : 0;

        return { top, bottom: top + ROW, height: ROW } as DOMRect;
      });
      vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(
        200,
      );
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    function mountVirtual(
      props: Record<string, unknown> = {},
      slots: Record<string, unknown> = {},
    ) {
      return mount(CDataTable, {
        attachTo: document.body,
        props: {
          columns: COLUMNS,
          data: MANY,
          rowKey: 'id',
          maxHeight: 200,
          virtualScroll: true,
          ...props,
        },
        slots,
      });
    }

    const drawn = (wrapper: ReturnType<typeof mount>) =>
      wrapper.findAll('tbody tr.c-data-table__row');

    const spacers = (wrapper: ReturnType<typeof mount>) =>
      wrapper
        .findAll('.c-data-table__spacer td')
        .map((cell) => (cell.element as HTMLElement).style.height);

    async function scrollTo(wrapper: ReturnType<typeof mount>, top: number) {
      const box = wrapper.find('.c-data-table__scroll').element;

      Object.defineProperty(box, 'scrollTop', {
        value: top,
        configurable: true,
      });
      box.dispatchEvent(new Event('scroll'));
      await nextTick();
      await nextTick();
    }

    it('draws only the rows in sight, the rest kept as room, and tells a screen reader where it is', async () => {
      const wrapper = mountVirtual();

      await nextTick();
      await nextTick();

      // 200 px of frame, 40 px rows: five in sight and eight past the edge.
      expect(drawn(wrapper)).toHaveLength(13);
      expect(spacers(wrapper)).toEqual([`${(1000 - 13) * ROW}px`]);
      expect(wrapper.find('table').attributes('aria-rowcount')).toBe('1001');
      expect(wrapper.find('thead tr').attributes('aria-rowindex')).toBe('1');
      expect(drawn(wrapper)[0]?.attributes('aria-rowindex')).toBe('2');

      await scrollTo(wrapper, 4000);

      const rows = drawn(wrapper);

      expect(rows[0]?.attributes('aria-rowindex')).toBe(`${100 - 8 + 2}`);
      expect(rows[0]?.find('td').text()).toBe('Bucket 92');
      expect(rows).toHaveLength(21);
      // The one above stands for the first row too, which has no rule
      // above it: a rule shorter, or the scroll grows under the reader.
      expect(spacers(wrapper)).toEqual([
        `calc(${92 * ROW}px - var(--bw-hair))`,
        `${(1000 - 113) * ROW}px`,
      ]);
      wrapper.unmount();
    });

    it('takes a row’s height from the rows under the first, which has no rule above it', async () => {
      // As a browser draws them: the first row a rule shorter than the rest.
      vi.spyOn(
        HTMLElement.prototype,
        'getBoundingClientRect',
      ).mockImplementation(function (this: HTMLElement) {
        const index = Number(this.getAttribute('aria-rowindex')) - 2;
        const top = index > 0 ? index * ROW - 1 : 0;
        const height = index === 0 ? ROW - 1 : ROW;

        return { top, bottom: top + height, height } as DOMRect;
      });

      // One row first (a search that matched one), then every row.
      const wrapper = mountVirtual({ data: MANY.slice(0, 1) });

      await nextTick();
      await nextTick();
      await wrapper.setProps({ data: MANY });
      await nextTick();
      await nextTick();

      expect(drawn(wrapper)).toHaveLength(13);
      expect(spacers(wrapper)).toEqual([`${(1000 - 13) * ROW}px`]);
      wrapper.unmount();
    });

    it('keeps the row holding the focus drawn wherever the scroll is, until the focus leaves it', async () => {
      const wrapper = mountVirtual({ checkable: true });

      await nextTick();
      await nextTick();

      const box = drawn(wrapper)[3]!.find<HTMLInputElement>(
        'input[type="checkbox"]',
      ).element;

      box.focus();
      await scrollTo(wrapper, 4000);

      expect(document.activeElement).toBe(box);
      expect(
        drawn(wrapper)
          .slice(0, 2)
          .map((row) => row.attributes('aria-rowindex')),
      ).toEqual(['5', `${100 - 8 + 2}`]);
      // The first spacer stands for the first row too, which has no rule.
      expect(spacers(wrapper)).toEqual([
        `calc(${3 * ROW}px - var(--bw-hair))`,
        `${(92 - 4) * ROW}px`,
        `${(1000 - 113) * ROW}px`,
      ]);

      box.blur();
      await scrollTo(wrapper, 4040);

      expect(drawn(wrapper)[0]?.attributes('aria-rowindex')).toBe(
        `${101 - 8 + 2}`,
      );
      wrapper.unmount();
    });

    it('keeps the row of an open context menu drawn, so Esc gives the focus back to it', async () => {
      const wrapper = mountVirtual({
        checkable: true,
        rowContextMenu: () => [{ key: 'rename', label: 'Rename' }],
      });

      await nextTick();
      await nextTick();

      const box = drawn(wrapper)[3]!.find<HTMLInputElement>(
        'input[type="checkbox"]',
      ).element;

      box.focus();
      box.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'F10',
          shiftKey: true,
          bubbles: true,
          cancelable: true,
        }),
      );
      await flushPromises();
      await nextTick();

      const menu = document.querySelector('[role="menu"]');

      expect(menu?.contains(document.activeElement)).toBe(true);

      await scrollTo(wrapper, 4000);
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          cancelable: true,
        }),
      );
      await flushPromises();
      await nextTick();

      expect(document.querySelector('[role="menu"]')).toBeNull();
      expect(document.activeElement).toBe(box);
      wrapper.unmount();
    });

    it('checks every row from the header box, drawn or not', async () => {
      const wrapper = mountVirtual({ checkable: true });

      await nextTick();
      await wrapper.find('thead input[type="checkbox"]').setValue(true);

      expect(wrapper.emitted('update:checkedRowKeys')?.[0]?.[0]).toHaveLength(
        1000,
      );
      wrapper.unmount();
    });

    it('sorts every row, not only those drawn', async () => {
      const wrapper = mountVirtual({ sort: { key: 'size', order: 'desc' } });

      await nextTick();
      await nextTick();

      expect(drawn(wrapper)[0]?.find('td').text()).toBe('Bucket 999');
      wrapper.unmount();
    });

    it('draws every row, and says why, without max-height', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const wrapper = mountVirtual({ maxHeight: undefined, data: ROWS });

      expect(drawn(wrapper)).toHaveLength(3);
      expect(wrapper.find('table').attributes('aria-rowcount')).toBeUndefined();
      expect(warn.mock.calls.join(' ')).toContain('needs `max-height`');
      wrapper.unmount();
    });

    it('leaves out opening rows, and says so', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const wrapper = mountVirtual(
        { data: ROWS },
        { expanded: () => h('p', 'Details') },
      );

      expect(wrapper.find('.c-data-table__expand').exists()).toBe(false);
      expect(wrapper.find('.c-data-table__detail').exists()).toBe(false);
      expect(warn.mock.calls.join(' ')).toContain('rows do not open');
      wrapper.unmount();
    });

    it('shows the empty state with no rows', () => {
      const wrapper = mountVirtual({ data: [] });

      expect(drawn(wrapper)).toHaveLength(0);
      expect(wrapper.text()).toContain('Nothing here yet');
      wrapper.unmount();
    });
  });

  it('takes its words from the locale', () => {
    const locale = extendLocale(en, {
      dataTable: {
        selectAll: 'Pick every row',
        selectRow: (name: string) => `Pick ${name}`,
        empty: 'No buckets yet',
      },
    });
    const table = (data: Bucket[]) =>
      mount(() =>
        h(CConfigProvider, { locale }, () =>
          h(CDataTable, {
            columns: COLUMNS,
            data,
            rowKey: 'name',
            checkable: true,
          }),
        ),
      );
    const wrapper = table(ROWS);
    const boxes = wrapper.findAll('input[type="checkbox"]');

    expect(boxes[0]!.attributes('aria-label')).toBe('Pick every row');
    expect(boxes[1]!.attributes('aria-label')).toBe(`Pick ${ROWS[0]!.name}`);
    expect(table([]).text()).toContain('No buckets yet');
  });
});
