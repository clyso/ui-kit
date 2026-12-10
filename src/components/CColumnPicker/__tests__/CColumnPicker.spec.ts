import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { nextTick, type Component } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import type { TableColumn } from '../../../types/table';
import Picker from '../CColumnPicker.vue';

// Generic over the row, which mount cannot infer from loose props.
const CColumnPicker = Picker as unknown as Component;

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

function mountPicker() {
  wrapper = mount(CColumnPicker, {
    attachTo: document.body,
    props: {
      columns: COLUMNS,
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
});
