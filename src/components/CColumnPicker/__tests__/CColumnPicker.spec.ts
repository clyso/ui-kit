import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref, type Component } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import type { TableColumn } from '../../../types/table';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import Table from '../../CDataTable/CDataTable.vue';
import Picker from '../CColumnPicker.vue';

// Generic over the row, which mount cannot infer from loose props.
const CColumnPicker = Picker as unknown as Component;
const CDataTable = Table as unknown as Component;

interface Bucket {
  id: string;
  name: string;
  city: string;
  size: number;
}

const COLUMNS: TableColumn<Bucket>[] = [
  { key: 'name', label: 'Bucket' },
  { key: 'city', label: 'City', hidden: true },
  { key: 'size', label: 'Size' },
  { key: 'actions', type: 'actions' },
];

let wrapper: VueWrapper | undefined;

afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
});

async function open(): Promise<void> {
  document.querySelector<HTMLElement>('button')!.click();
  await flushPromises();
  await nextTick();
}

function rows(): HTMLElement[] {
  return [
    ...document.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]'),
  ];
}

function resetItem(): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find(
    (item) => item.textContent?.trim() === 'Reset',
  );
}

function mountPicker(props: Record<string, unknown> = {}) {
  wrapper = mount(CColumnPicker, {
    attachTo: document.body,
    props: {
      columns: COLUMNS,
      ...props,
      'onUpdate:columns': (columns: unknown) =>
        wrapper?.setProps({ columns } as never),
    },
  });

  return wrapper;
}

const hiddenOf = (w: VueWrapper) =>
  (w.props() as { columns: TableColumn<Bucket>[] }).columns
    .filter((column) => column.hidden)
    .map((column) => column.key);

describe('CColumnPicker', () => {
  it('is a toolbar button, sm unless a size is given', async () => {
    const w = mountPicker();
    const button = () => w.find('button.c-column-picker');

    expect(button().classes()).toContain('c-button--sm');

    for (const size of ['md', 'lg', 'touch'] as const) {
      await w.setProps({ size } as never);
      expect(button().classes()).toContain(`c-button--${size}`);
    }
  });

  it('gives its attributes to its button, with the menu closed or open', async () => {
    wrapper = mount(CColumnPicker, {
      attachTo: document.body,
      props: { columns: COLUMNS },
      attrs: {
        id: 'bucket-columns',
        class: 'own',
        'data-test': 'columns',
        'aria-describedby': 'columns-hint',
      },
    });
    const button = document.querySelector<HTMLElement>('button')!;

    expect(button.id).toBe('bucket-columns');
    expect(button.classList).toContain('c-column-picker');
    expect(button.classList).toContain('own');
    expect(button.dataset.test).toBe('columns');
    expect(button.getAttribute('aria-describedby')).toBe('columns-hint');

    await open();

    const menu = document.querySelector<HTMLElement>('[role="menu"]')!;

    expect(menu.dataset.test).toBeUndefined();
    expect(menu.classList).not.toContain('own');
    expect(button.getAttribute('aria-controls')).toBe(menu.id);
  });

  it('lists the labelled columns, ticked while shown, the first locked', async () => {
    mountPicker();
    await open();

    expect(rows().map((row) => row.textContent?.trim())).toEqual([
      'Bucket',
      'City',
      'Size',
    ]);
    expect(rows().map((row) => row.getAttribute('aria-checked'))).toEqual([
      'true',
      'false',
      'true',
    ]);
    expect(rows()[0]?.getAttribute('aria-disabled')).toBe('true');
  });

  it('flips a column, stays open, and resets to the first set', async () => {
    const w = mountPicker();

    await open();
    rows()[2]?.click();
    await flushPromises();
    rows()[1]?.click();
    await flushPromises();

    expect(hiddenOf(w)).toEqual(['size']);
    expect(rows()).toHaveLength(3);

    resetItem()?.click();
    await flushPromises();
    expect(hiddenOf(w)).toEqual(['city']);
  });

  it('keeps Reset off until something changed', async () => {
    mountPicker();
    await open();

    expect(resetItem()?.getAttribute('aria-disabled')).toBe('true');
  });

  it('takes columns that arrive later as they come', async () => {
    const w: VueWrapper = mount(CColumnPicker, {
      attachTo: document.body,
      props: {
        columns: [],
        'onUpdate:columns': (columns: unknown) =>
          void w.setProps({ columns } as never),
      },
    });

    wrapper = w;
    await w.setProps({ columns: COLUMNS } as never);
    await open();

    expect(resetItem()?.getAttribute('aria-disabled')).toBe('true');
    rows()[2]?.click();
    await flushPromises();
    resetItem()?.click();
    await flushPromises();
    expect(hiddenOf(w)).toEqual(['city']);
  });

  it.each([
    [['name'], [null, 'true', null]],
    [
      ['name', 'city', 'size'],
      [null, null, null],
    ],
  ])(
    'locks the first listed column that shows (hidden: %j)',
    async (hidden, disabled) => {
      wrapper = mount(CColumnPicker, {
        attachTo: document.body,
        props: {
          columns: COLUMNS.map((column) => ({
            ...column,
            hidden: hidden.includes(column.key),
          })),
        },
      });
      await open();

      expect(rows().map((row) => row.getAttribute('aria-disabled'))).toEqual(
        disabled,
      );
    },
  );

  it('takes its words from the locale', async () => {
    const locale = extendLocale(en, {
      columnPicker: { label: 'Fields', reset: 'Show all' },
    });

    wrapper = mount(
      () =>
        h(CConfigProvider, { locale }, () =>
          h(CColumnPicker, { columns: COLUMNS }),
        ),
      { attachTo: document.body },
    );

    expect(document.querySelector('button')?.textContent?.trim()).toBe(
      'Fields',
    );

    await open();

    expect(
      [...document.querySelectorAll('[role="menuitem"]')].some(
        (item) => item.textContent?.trim() === 'Show all',
      ),
    ).toBe(true);
  });
});

describe('CColumnPicker draggable', () => {
  const ORDERED: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'city', label: 'City', hidden: true },
    { key: 'size', label: 'Size' },
    { key: 'owner', label: 'Owner' },
    { key: 'actions', type: 'actions' },
  ];

  const keysOf = (w: VueWrapper) =>
    (w.props() as { columns: TableColumn<Bucket>[] }).columns.map(
      (column) => column.key,
    );

  function panelRows(): HTMLElement[] {
    return [
      ...document.querySelectorAll<HTMLElement>(
        '[role="dialog"] .c-column-picker__row',
      ),
    ];
  }

  function rowOf(label: string): HTMLElement {
    return panelRows().find((row) => row.textContent?.includes(label))!;
  }

  function moveButton(label: string, way: 'up' | 'down'): HTMLButtonElement {
    return rowOf(label).querySelector<HTMLButtonElement>(
      `[data-move="${way}"]`,
    )!;
  }

  function live(): string {
    return (
      document
        .querySelector('[role="dialog"] [aria-live="polite"]')
        ?.textContent?.trim() ?? ''
    );
  }

  function resetButton(): HTMLButtonElement {
    return [
      ...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button'),
    ].find((button) => button.textContent?.trim() === 'Reset')!;
  }

  async function openPanel(columns = ORDERED): Promise<VueWrapper> {
    const w = mountPicker({ columns, draggable: true });

    await open();

    return w;
  }

  it('opens a panel of checkboxes with up and down buttons named from the locale', async () => {
    await openPanel();

    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    expect(panelRows().map((row) => row.textContent?.trim())).toEqual([
      'Bucket',
      'City',
      'Size',
      'Owner',
    ]);
    expect(
      panelRows().map(
        (row) => row.querySelector<HTMLInputElement>('input')!.checked,
      ),
    ).toEqual([true, false, true, true]);
    expect(moveButton('City', 'up').getAttribute('aria-label')).toBe(
      'Move City up',
    );
    expect(moveButton('City', 'down').getAttribute('aria-label')).toBe(
      'Move City down',
    );
  });

  it('keeps the lead column first: no grip, no moves, nothing passes it', async () => {
    await openPanel();

    const lead = rowOf('Bucket');

    expect(lead.querySelector('input')!.disabled).toBe(true);
    expect(
      lead.querySelector(
        '.c-column-picker__grip:not(.c-column-picker__grip--none)',
      ),
    ).toBeNull();
    expect(moveButton('Bucket', 'up').disabled).toBe(true);
    expect(moveButton('Bucket', 'down').disabled).toBe(true);
    expect(moveButton('City', 'up').disabled).toBe(true);
    expect(moveButton('Owner', 'down').disabled).toBe(true);
    expect(
      rowOf('City').querySelector('.c-column-picker__grip'),
    ).not.toBeNull();
  });

  it('moves a row with its buttons, emits the order and announces it', async () => {
    const w = await openPanel();
    const down = moveButton('City', 'down');

    down.focus();
    down.click();
    await flushPromises();

    expect(keysOf(w)).toEqual(['name', 'size', 'city', 'owner', 'actions']);
    expect(panelRows().map((row) => row.textContent?.trim())).toEqual([
      'Bucket',
      'Size',
      'City',
      'Owner',
    ]);
    expect(live()).toBe('City, position 3 of 4');
    expect(document.activeElement).toBe(moveButton('City', 'down'));

    moveButton('Owner', 'up').click();
    await flushPromises();
    expect(keysOf(w)).toEqual(['name', 'size', 'owner', 'city', 'actions']);
    expect(live()).toBe('Owner, position 3 of 4');
  });

  it('hands the focus to the other button when the row can go no further', async () => {
    await openPanel();
    const up = moveButton('Size', 'up');

    up.focus();
    up.click();
    await flushPromises();

    expect(moveButton('Size', 'up').disabled).toBe(true);
    expect(document.activeElement).toBe(moveButton('Size', 'down'));
  });

  it('moves a row with Alt and the arrows, the focus staying put', async () => {
    const w = await openPanel();
    const box = rowOf('Owner').querySelector<HTMLInputElement>('input')!;

    box.focus();
    box.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowUp',
        altKey: true,
        bubbles: true,
      }),
    );
    await flushPromises();

    expect(keysOf(w)).toEqual(['name', 'city', 'owner', 'size', 'actions']);
    expect(document.activeElement).toBe(rowOf('Owner').querySelector('input'));

    // Never above the lead column.
    for (let i = 0; i < 3; i++) {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowUp',
          altKey: true,
          bubbles: true,
        }),
      );
      await flushPromises();
    }

    expect(keysOf(w)).toEqual(['name', 'owner', 'city', 'size', 'actions']);

    // A plain arrow is the page's, not a move.
    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
    );
    await flushPromises();
    expect(keysOf(w)).toEqual(['name', 'owner', 'city', 'size', 'actions']);
  });

  it('shows and hides with the checkboxes, the lead column locked', async () => {
    const w = await openPanel();

    rowOf('City').querySelector('input')!.click();
    await flushPromises();

    expect(hiddenOf(w)).toEqual([]);
  });

  it('resets the order and the hidden columns, off until something changed', async () => {
    const w = await openPanel();

    expect(resetButton().disabled).toBe(true);

    moveButton('Owner', 'up').click();
    await flushPromises();
    rowOf('Size').querySelector('input')!.click();
    await flushPromises();

    expect(resetButton().disabled).toBe(false);

    resetButton().click();
    await flushPromises();

    expect(keysOf(w)).toEqual(['name', 'city', 'size', 'owner', 'actions']);
    expect(hiddenOf(w)).toEqual(['city']);
    expect(resetButton().disabled).toBe(true);
  });

  describe('dragging by the grip', () => {
    // jsdom lays nothing out: each row 36 px tall, one under the other.
    function layOut(): void {
      panelRows().forEach((row, index) => {
        row.getBoundingClientRect = () =>
          ({ top: index * 36, height: 36, bottom: index * 36 + 36 }) as DOMRect;
      });
    }

    function pointer(target: Element, type: string, clientY = 0): void {
      target.dispatchEvent(
        new MouseEvent(type, { bubbles: true, button: 0, clientY }),
      );
    }

    const gripOf = (label: string) =>
      rowOf(label).querySelector('.c-column-picker__grip')!;

    it('drops a row where the line shows', async () => {
      const w = await openPanel();

      layOut();
      pointer(gripOf('Owner'), 'pointerdown', 120);
      await nextTick();
      expect(rowOf('Owner').classList).toContain(
        'c-column-picker__row--dragging',
      );

      // Above Size's middle: the line goes over Size.
      pointer(gripOf('Owner'), 'pointermove', 80);
      await nextTick();
      expect(rowOf('Size').classList).toContain(
        'c-column-picker__row--drop-before',
      );

      // Up over the lead column: held under it.
      pointer(gripOf('Owner'), 'pointermove', 5);
      await nextTick();
      expect(rowOf('City').classList).toContain(
        'c-column-picker__row--drop-before',
      );
      expect(rowOf('Bucket').classList).not.toContain(
        'c-column-picker__row--drop-before',
      );

      pointer(gripOf('Owner'), 'pointerup', 5);
      await flushPromises();

      expect(keysOf(w)).toEqual(['name', 'owner', 'city', 'size', 'actions']);
      expect(live()).toBe('Owner, position 2 of 4');
      expect(
        document.querySelector('.c-column-picker__row--dragging'),
      ).toBeNull();
    });

    it('draws a line under the last row for the end', async () => {
      const w = await openPanel();

      layOut();
      pointer(gripOf('City'), 'pointerdown', 50);
      pointer(gripOf('City'), 'pointermove', 200);
      await nextTick();

      expect(rowOf('Owner').classList).toContain(
        'c-column-picker__row--drop-after',
      );

      pointer(gripOf('City'), 'pointerup', 200);
      await flushPromises();
      expect(keysOf(w)).toEqual(['name', 'size', 'owner', 'city', 'actions']);
    });

    it('moves nothing when dropped in place or cancelled with Esc', async () => {
      const w = await openPanel();

      layOut();
      pointer(gripOf('Size'), 'pointerdown', 80);
      pointer(gripOf('Size'), 'pointermove', 85);
      await nextTick();
      expect(document.querySelector('[class*="--drop-"]')).toBeNull();

      pointer(gripOf('Size'), 'pointermove', 200);
      await nextTick();
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      await nextTick();

      expect(document.querySelector('[class*="--drop-"]')).toBeNull();
      // Esc ends the drag, not the panel.
      expect(document.querySelector('[role="dialog"]')).not.toBeNull();

      pointer(gripOf('Size'), 'pointerup', 200);
      await flushPromises();
      expect(keysOf(w)).toEqual(['name', 'city', 'size', 'owner', 'actions']);
    });
  });

  it('reorders the table that shares its columns', async () => {
    const columns = ref<TableColumn<Bucket>[]>(
      ORDERED.map((column) => ({ ...column, hidden: false })),
    );

    wrapper = mount(
      defineComponent({
        setup: () => () => [
          h(CColumnPicker, {
            draggable: true,
            columns: columns.value,
            'onUpdate:columns': (next: TableColumn<Bucket>[]) =>
              (columns.value = next),
          }),
          h(CDataTable, {
            columns: columns.value,
            data: [{ id: '1', name: 'photos', city: 'Bonn', size: 1 }],
            rowKey: 'id',
            ariaLabel: 'Buckets',
          }),
        ],
      }),
      { attachTo: document.body },
    );

    const headings = () =>
      [...document.querySelectorAll('table th')]
        .map((th) => th.textContent?.trim())
        .filter(Boolean);

    expect(headings()).toEqual(['Bucket', 'City', 'Size', 'Owner']);

    await open();
    moveButton('City', 'down').click();
    await flushPromises();

    expect(headings()).toEqual(['Bucket', 'Size', 'City', 'Owner']);
  });

  it('takes its move words from the locale', async () => {
    const locale = extendLocale(en, {
      columnPicker: {
        moveUp: (label: string) => `Raise ${label}`,
        moved: (label: string, position: number) => `${label} at ${position}`,
      },
    });

    wrapper = mount(
      () =>
        h(CConfigProvider, { locale }, () =>
          h(CColumnPicker, { columns: ORDERED, draggable: true }),
        ),
      { attachTo: document.body },
    );
    await open();

    expect(moveButton('Size', 'up').getAttribute('aria-label')).toBe(
      'Raise Size',
    );
    moveButton('Size', 'up').click();
    await flushPromises();
    expect(live()).toBe('Size at 2');
  });
});
