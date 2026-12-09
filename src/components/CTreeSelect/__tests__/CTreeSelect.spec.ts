import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vitest';
import { h, nextTick } from 'vue';
import {
  drawnIndexes,
  stubVirtualLayout,
} from '../../../composables/__tests__/virtualLayout';
import type { Key } from '../../../types/key';
import type { TreeNode } from '../../../types/tree';
import CField from '../../CField/CField.vue';
import CTreeSelect from '../CTreeSelect.vue';

/** What `update:modelValue` hands a tree select whose `v-model` is a `T`. */
type Picked<T extends Key | Key[] | null> = Parameters<
  NonNullable<Parameters<typeof CTreeSelect<T, Key>>[0]['onUpdate:modelValue']>
>[0];

const DATA: TreeNode[] = [
  {
    key: 'photos',
    label: 'photos',
    children: [
      {
        key: 'photos/2026/',
        label: '2026/',
        children: [
          { key: 'photos/2026/a.jpg', label: 'a.jpg' },
          { key: 'photos/2026/b.jpg', label: 'b.jpg' },
        ],
      },
      { key: 'photos/thumbs/', label: 'thumbs/', children: [] },
    ],
  },
  { key: 'backups', label: 'backups', children: [] },
  { key: 'legacy', label: 'legacy', disabled: true },
];

let wrapper: VueWrapper | undefined;

function mountSelect(props: Record<string, unknown> = {}) {
  wrapper = mount(CTreeSelect, {
    props: {
      data: DATA,
      ariaLabel: 'Location',
      'onUpdate:modelValue': (value: unknown) =>
        wrapper!.setProps({ modelValue: value }),
      ...props,
    },
    attachTo: document.body,
  });

  return wrapper;
}

function model(): unknown {
  return (wrapper!.props() as { modelValue: unknown }).modelValue;
}

function control() {
  return wrapper!.get<HTMLElement>('[role="combobox"]');
}

function tree(): HTMLElement | null {
  return document.body.querySelector('[role="tree"]');
}

function row(key: Key): HTMLElement {
  return document.body.querySelector<HTMLElement>(
    `[role="treeitem"][data-key="${String(key)}"]`,
  )!;
}

function labels(): string[] {
  return [...document.body.querySelectorAll<HTMLElement>('.c-tree__label')].map(
    (each) => each.textContent!.trim(),
  );
}

async function keyOn(element: Element, key: string) {
  element.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
  await flushPromises();
}

beforeAll(() => {
  Element.prototype.scrollIntoView = () => undefined;
});

/** Opens with a press on the field, as a mouse does: the focus stays there. */
async function pressOpen() {
  control().element.dispatchEvent(
    new MouseEvent('pointerdown', { bubbles: true, cancelable: true }),
  );
  await flushPromises();
  await nextTick();
}

/** The rows scrolled into view while `act` runs. */
async function revealedBy(act: () => Promise<void>): Promise<Element[]> {
  const spy = vi.spyOn(Element.prototype, 'scrollIntoView');

  await act();

  const rows = spy.mock.contexts as Element[];

  spy.mockRestore();

  return rows;
}

afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
});

describe('CTreeSelect', () => {
  it('is a combobox that opens a tree and says so', async () => {
    mountSelect({ placeholder: 'Any bucket' });

    expect(control().text()).toBe('Any bucket');
    expect(control().attributes('aria-haspopup')).toBe('tree');
    expect(control().attributes('aria-expanded')).toBe('false');

    await keyOn(control().element, 'ArrowDown');

    expect(tree()).not.toBeNull();
    expect(control().attributes('aria-expanded')).toBe('true');
    expect(control().attributes('aria-controls')).toBe(tree()!.id);
    expect(tree()!.getAttribute('aria-label')).toBe('Location');
    // The focus goes into the tree, to its first row.
    expect(document.activeElement).toBe(row('photos'));
  });

  it('picks a row with Enter, closes, and gives the focus back', async () => {
    mountSelect();
    await keyOn(control().element, 'Enter');
    await keyOn(row('photos'), 'ArrowDown');
    expect(document.activeElement).toBe(row('backups'));

    await keyOn(row('backups'), 'Enter');

    expect(model()).toBe('backups');
    expect(tree()).toBeNull();
    expect(document.activeElement).toBe(control().element);
    expect(control().text()).toBe('backups');
  });

  it('opens the folders to the pick, and its row has the focus', async () => {
    mountSelect({ modelValue: 'photos/2026/b.jpg' });
    await keyOn(control().element, 'ArrowDown');

    expect(row('photos/2026/b.jpg').getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(row('photos/2026/b.jpg'));
  });

  it('shows the path with showPath', () => {
    mountSelect({ modelValue: 'photos/2026/a.jpg', showPath: true });
    expect(control().text()).toBe('photos / 2026/ / a.jpg');
  });

  it('Esc in the tree closes and gives the focus back', async () => {
    mountSelect();
    await keyOn(control().element, 'ArrowDown');
    await keyOn(row('photos'), 'Escape');

    expect(tree()).toBeNull();
    expect(document.activeElement).toBe(control().element);
  });

  it('puts the focus in once the panel has its height, to scroll to the row', async () => {
    mountSelect();

    // The panel's height when the focus went in.
    let heightAtFocus: string | undefined;
    const onFocus = () => {
      heightAtFocus ??= document.body.querySelector<HTMLElement>(
        '.c-tree-select__panel',
      )?.style.maxHeight;
    };

    document.addEventListener('focusin', onFocus);
    await keyOn(control().element, 'ArrowDown');
    document.removeEventListener('focusin', onFocus);

    expect(document.activeElement).toBe(row('photos'));
    expect(heightAtFocus).toMatch(/px$/);
  });

  it('opened with a press, scrolls the pick into view, in a shut folder too', async () => {
    mountSelect({ modelValue: 'photos/2026/b.jpg' });

    const shown = await revealedBy(pressOpen);

    // Its folders open, and the focus stays in the field.
    expect(row('photos/2026/').getAttribute('aria-expanded')).toBe('true');
    expect(shown).toContain(row('photos/2026/b.jpg'));
    expect(document.activeElement).toBe(control().element);
  });

  it('with multiple, opened with a press, shows the first pick', async () => {
    mountSelect({
      multiple: true,
      modelValue: ['backups', 'photos/2026/b.jpg'],
    });

    const shown = await revealedBy(pressOpen);

    expect(shown).toContain(row('photos/2026/b.jpg'));
    expect(shown).not.toContain(row('backups'));
  });

  it('↑ on the first row goes back to the field', async () => {
    mountSelect();
    await keyOn(control().element, 'ArrowDown');
    await keyOn(row('photos'), 'ArrowUp');

    expect(tree()).not.toBeNull();
    expect(document.activeElement).toBe(control().element);
  });

  it('with leafOnly, Enter on a folder opens it instead of picking it', async () => {
    mountSelect({ leafOnly: true });
    await keyOn(control().element, 'ArrowDown');
    await keyOn(row('photos'), 'Enter');

    expect(model()).toBeUndefined();
    expect(row('photos').getAttribute('aria-expanded')).toBe('true');
  });

  it('clears to null', async () => {
    mountSelect({ modelValue: 'backups', clearable: true });
    await wrapper!.get('.c-tree-select__clear').trigger('click');

    expect(model()).toBeNull();
    expect(wrapper!.emitted('clear')).toHaveLength(1);
  });

  it('clears to an empty array with multiple', async () => {
    mountSelect({ multiple: true, modelValue: ['backups'], clearable: true });
    await wrapper!.get('.c-tree-select__clear').trigger('click');

    expect(wrapper!.emitted('update:modelValue')).toEqual([[[]]]);
  });

  it('types update:modelValue as its model, never undefined', () => {
    // `yarn lint:types` checks these; at run time they do nothing.
    expectTypeOf<Picked<string | null>>().toEqualTypeOf<string | null>();
    expectTypeOf<Picked<string[]>>().toEqualTypeOf<string[]>();
  });

  it('filters the tree and opens the folders on the way to a match', async () => {
    mountSelect({ filterable: true });

    const input = wrapper!.get<HTMLInputElement>('input');

    input.element.value = 'b.j';
    await input.trigger('input');
    await flushPromises();

    expect(labels()).toEqual(['photos', '2026/', 'b.jpg']);
    expect(document.body.querySelector('mark')?.textContent).toBe('b.j');

    const status = document.body.querySelector(
      '.c-tree-select__panel > [role="status"]',
    )!;

    expect(status.textContent).toBe('');

    input.element.value = 'zzz';
    await input.trigger('input');
    await flushPromises();
    expect(status.isConnected).toBe(true);
    expect(status.textContent).toContain('Nothing matches “zzz”');
    expect(tree()).toBeNull();
    expect(control().attributes('aria-controls')).toBeUndefined();
  });

  it('↓ from the filter goes to the first match', async () => {
    mountSelect({ filterable: true, modelValue: 'backups' });

    const input = wrapper!.get<HTMLInputElement>('input');

    await keyOn(input.element, 'ArrowDown');
    input.element.value = 'b.jpg';
    await input.trigger('input');
    await flushPromises();
    await keyOn(input.element, 'ArrowDown');

    expect(document.activeElement).toBe(row('photos/2026/b.jpg'));
  });

  it('on a large tree, filters after a pause in the typing', async () => {
    const data: TreeNode[] = Array.from({ length: 30 }, (_, b) => ({
      key: `b${b}`,
      label: `bucket-${b}`,
      children: Array.from({ length: 20 }, (__, o) => ({
        key: `b${b}/o${o}`,
        label: `object-${b}-${o}`,
      })),
    }));

    mountSelect({ data, filterable: true });

    const input = wrapper!.get<HTMLInputElement>('input');

    // The pause in fake time: the real one is at the mercy of a busy machine.
    vi.useFakeTimers();
    input.element.value = 'object-7-1';
    await input.trigger('input');
    await flushPromises();
    expect(labels()).toHaveLength(30);

    await vi.advanceTimersByTimeAsync(150);
    vi.useRealTimers();
    await flushPromises();
    expect(labels()).toEqual([
      'bucket-7',
      'object-7-1',
      ...Array.from({ length: 10 }, (_, at) => `object-7-1${at}`),
    ]);
  });

  it('on a large tree, Enter before the pause goes to the first match of all that is typed', async () => {
    const data: TreeNode[] = Array.from({ length: 30 }, (_, b) => ({
      key: `b${b}`,
      label: `bucket-${b}`,
      children: Array.from({ length: 20 }, (__, o) => ({
        key: `b${b}/o${o}`,
        label: `object-${b}-${o}`,
      })),
    }));

    mountSelect({ data, filterable: true });

    const input = wrapper!.get<HTMLInputElement>('input');

    input.element.value = 'object-7-1';
    await input.trigger('input');
    await keyOn(input.element, 'Enter');
    await flushPromises();
    await nextTick();

    expect(document.activeElement).toBe(row('b7/o1'));
    expect(labels()).toHaveLength(12);
  });

  it('typing on a row goes to the filter', async () => {
    mountSelect({ filterable: true });
    await keyOn(control().element, 'ArrowDown');
    await keyOn(row('photos'), 't');

    expect(document.activeElement).toBe(control().element);
    expect((control().element as HTMLInputElement).value).toBe('t');
  });

  describe('multiple', () => {
    it('checks with Space and Enter and shows tokens; parent keeps the folder', async () => {
      mountSelect({ multiple: true, modelValue: [] });
      await keyOn(control().element, 'ArrowDown');
      await keyOn(row('photos'), 'ArrowRight');
      await keyOn(row('photos'), 'ArrowDown');

      // 2026/ holds both files: checking it is one token.
      await keyOn(row('photos/2026/'), ' ');
      expect(model()).toEqual(['photos/2026/']);
      expect(row('photos/2026/').getAttribute('aria-checked')).toBe('true');
      expect(row('photos').getAttribute('aria-checked')).toBe('mixed');

      await keyOn(row('photos/2026/'), 'ArrowDown');
      await keyOn(row('photos/thumbs/'), 'Enter');

      // thumbs/ is empty, so the bucket is now full.
      expect(model()).toEqual(['photos']);
      expect(tree()).not.toBeNull();
      expect(wrapper!.findAll('.c-token__text').map((t) => t.text())).toEqual([
        'photos',
      ]);
    });

    it('child lists only what holds nothing; all lists everything', async () => {
      mountSelect({
        multiple: true,
        modelValue: [],
        checkStrategy: 'child',
        defaultExpandAll: true,
      });
      await keyOn(control().element, 'ArrowDown');
      await keyOn(row('photos/2026/'), ' ');
      expect(model()).toEqual(['photos/2026/a.jpg', 'photos/2026/b.jpg']);

      await wrapper!.setProps({ checkStrategy: 'all', modelValue: [] });
      await keyOn(row('photos/2026/'), ' ');
      expect(model()).toEqual([
        'photos/2026/',
        'photos/2026/a.jpg',
        'photos/2026/b.jpg',
      ]);
    });

    it('a click on a leaf checks it; Backspace takes the last token', async () => {
      mountSelect({ multiple: true, modelValue: [], defaultExpandAll: true });
      await keyOn(control().element, 'ArrowDown');

      row('photos/2026/a.jpg')
        .querySelector<HTMLElement>('.c-tree__row')!
        .click();
      await flushPromises();
      expect(model()).toEqual(['photos/2026/a.jpg']);

      await control().trigger('keydown', { key: 'Backspace' });
      expect(model()).toEqual([]);
    });

    it('names the token the cursor lands on to a screen reader', async () => {
      mountSelect({
        multiple: true,
        modelValue: ['photos/2026/a.jpg', 'backups'],
      });

      const status = () =>
        wrapper!.get('.c-tree-select__tokens [role="status"]');

      await control().trigger('keydown', { key: 'ArrowLeft' });
      await nextTick();
      expect(status().text()).toBe('backups');

      await control().trigger('keydown', { key: 'ArrowLeft' });
      await nextTick();
      expect(status().text()).toBe('a.jpg');

      await control().trigger('keydown', { key: 'Delete' });
      await nextTick();
      expect(status().text()).toBe('Removed a.jpg');
    });

    it('with checkStrictly, each box is its node’s own', async () => {
      mountSelect({
        multiple: true,
        checkStrictly: true,
        checkStrategy: 'all',
        modelValue: [],
        defaultExpandAll: true,
      });
      await keyOn(control().element, 'ArrowDown');

      // A folder checks itself alone, and its folder does not follow.
      await keyOn(row('photos/2026/'), ' ');
      expect(model()).toEqual(['photos/2026/']);
      expect(row('photos/2026/').getAttribute('aria-checked')).toBe('true');
      expect(row('photos/2026/a.jpg').getAttribute('aria-checked')).toBe(
        'false',
      );
      expect(row('photos').getAttribute('aria-checked')).toBe('false');

      // All a folder holds checked leaves the folder as it was.
      row('photos/2026/a.jpg')
        .querySelector<HTMLElement>('.c-tree__row')!
        .click();
      await flushPromises();
      await keyOn(row('photos/2026/b.jpg'), 'Enter');
      await keyOn(row('photos/2026/'), ' ');
      expect(model()).toEqual(['photos/2026/a.jpg', 'photos/2026/b.jpg']);
      expect(row('photos/2026/').getAttribute('aria-checked')).toBe('false');
      expect(wrapper!.findAll('.c-token__text').map((t) => t.text())).toEqual([
        'a.jpg',
        'b.jpg',
      ]);

      // A token goes alone, `all` or not; clearing empties the array.
      await keyOn(row('photos'), ' ');
      await wrapper!.findAll('.c-token__remove')[2]!.trigger('click');
      expect(model()).toEqual(['photos/2026/a.jpg', 'photos/2026/b.jpg']);

      await wrapper!.setProps({ clearable: true });
      await wrapper!.get('.c-tree-select__clear').trigger('click');
      expect(model()).toEqual([]);
    });

    it('a check made while filtering means the whole folder', async () => {
      mountSelect({ multiple: true, modelValue: [] });

      const input = wrapper!.get<HTMLInputElement>('input');

      input.element.value = 'a.jpg';
      await input.trigger('input');
      await flushPromises();
      expect(labels()).toEqual(['photos', '2026/', 'a.jpg']);

      // 2026/ shows a.jpg alone, but checking a.jpg does not make it full.
      await keyOn(row('photos/2026/a.jpg'), ' ');
      expect(model()).toEqual(['photos/2026/a.jpg']);
    });
  });

  it('a filtered tree shows folders checked by what is hidden too', async () => {
    mountSelect({ multiple: true, modelValue: ['photos/thumbs/'] });

    const input = wrapper!.get<HTMLInputElement>('input');

    input.element.focus();
    input.element.value = 'a.jpg';
    await input.trigger('input');
    await flushPromises();

    // thumbs/ is filtered out but checked: its bucket is part checked.
    expect(row('photos').getAttribute('aria-checked')).toBe('mixed');
    expect(row('photos/2026/').getAttribute('aria-checked')).toBe('false');

    row('photos/2026/a.jpg')
      .querySelector<HTMLElement>('.c-tree__check')!
      .dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    row('photos/2026/a.jpg')
      .querySelector<HTMLElement>('.c-tree__check')!
      .click();
    await flushPromises();

    expect(model()).toEqual(['photos/thumbs/', 'photos/2026/a.jpg']);
    // b.jpg is hidden and unchecked: neither folder is full.
    expect(row('photos/2026/').getAttribute('aria-checked')).toBe('mixed');
    expect(row('photos').getAttribute('aria-checked')).toBe('mixed');
    // The focus stayed in the filter.
    expect(document.activeElement).toBe(input.element);
  });

  it('a field around it sees the focus leave, not go into the panel', async () => {
    const left: (EventTarget | null)[] = [];
    const outside = document.createElement('button');

    document.body.append(outside);
    wrapper = mount(
      {
        render: () =>
          h(
            'div',
            {
              onFocusout: (event: FocusEvent) => left.push(event.relatedTarget),
            },
            [h(CTreeSelect, { data: DATA, ariaLabel: 'Location' })],
          ),
      },
      { attachTo: document.body },
    );

    control().element.focus();
    await keyOn(control().element, 'ArrowDown');
    expect(document.activeElement).toBe(row('photos'));
    expect(left).toEqual([]);

    outside.focus();
    await flushPromises();

    expect(left).toEqual([outside]);
    expect(tree()).toBeNull();
    outside.remove();
  });

  it('a checked folder that loads its children names them with child', async () => {
    let finish: (nodes: TreeNode[]) => void = () => undefined;

    mountSelect({
      data: [{ key: 'lazy', label: 'lazy', isLeaf: false }],
      multiple: true,
      checkStrategy: 'child',
      modelValue: ['lazy'],
      onLoad: () =>
        new Promise<TreeNode[]>((resolve) => {
          finish = resolve;
        }),
    });
    await keyOn(control().element, 'ArrowDown');
    await keyOn(row('lazy'), 'ArrowRight');
    finish([
      { key: 'lazy/x', label: 'x' },
      { key: 'lazy/y', label: 'y' },
    ]);
    await flushPromises();
    await new Promise((resolve) => setTimeout(resolve));
    await flushPromises();

    expect(model()).toEqual(['lazy/x', 'lazy/y']);
    expect(wrapper!.emitted('update:modelValue')).toHaveLength(1);
  });

  it('removes the token of an unknown or disabled key under all', async () => {
    mountSelect({
      multiple: true,
      checkStrategy: 'all',
      modelValue: ['legacy', 'gone'],
    });

    await wrapper!.findAll('.c-token__remove')[1]!.trigger('click');
    expect(model()).toEqual(['legacy']);

    await control().trigger('keydown', { key: 'Backspace' });
    expect(model()).toEqual([]);
  });

  it('never picks a disabled folder, nor one holding a disabled row unchecked', async () => {
    mountSelect({
      multiple: true,
      modelValue: [],
      defaultExpandAll: true,
      data: [
        {
          key: 'archive',
          label: 'archive',
          disabled: true,
          children: [{ key: 'archive/2019/', label: '2019/' }],
        },
        {
          key: 'host',
          label: 'host',
          children: [
            { key: 'osd.1', label: 'osd.1' },
            { key: 'osd.2', label: 'osd.2' },
            { key: 'osd.5', label: 'osd.5', disabled: true },
          ],
        },
      ],
    });
    await keyOn(control().element, 'ArrowDown');

    await keyOn(row('archive/2019/'), ' ');
    expect(model()).toEqual(['archive/2019/']);

    await keyOn(row('host'), ' ');
    // The host holds an out OSD: its two OSDs, not the host.
    expect(model()).toEqual(['archive/2019/', 'osd.1', 'osd.2']);
    expect(row('host').getAttribute('aria-checked')).toBe('true');

    // Checked as far as it goes, so the host's box unchecks.
    await keyOn(row('host'), ' ');
    expect(model()).toEqual(['archive/2019/']);
  });

  it('a field around it does not reach the tree’s checkboxes', async () => {
    wrapper = mount(
      {
        render: () =>
          h(
            CField,
            { label: 'Buckets', error: 'Pick one.', required: true },
            () =>
              h(CTreeSelect, { data: DATA, multiple: true, modelValue: [] }),
          ),
      },
      { attachTo: document.body },
    );
    await keyOn(wrapper.get('[role="combobox"]').element, 'ArrowDown');

    const input = document.body.querySelector('.c-tree__check input')!;

    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBeNull();
    expect(input.getAttribute('required')).toBeNull();
  });

  it('loads a folder with onLoad and keeps it for the next opening', async () => {
    const onLoad = vi.fn(async (node: TreeNode) => [
      { key: `${node.key}/x`, label: 'x' },
    ]);

    mountSelect({
      data: [{ key: 'lazy', label: 'lazy', isLeaf: false }],
      onLoad,
    });
    await keyOn(control().element, 'ArrowDown');
    await keyOn(row('lazy'), 'ArrowRight');
    await new Promise((resolve) => setTimeout(resolve));
    await flushPromises();

    expect(row('lazy').getAttribute('aria-expanded')).toBe('true');
    expect(labels()).toEqual(['lazy', 'x']);

    await keyOn(row('lazy'), 'Escape');
    await keyOn(control().element, 'ArrowDown');
    await flushPromises();

    expect(labels()).toEqual(['lazy', 'x']);
    expect(onLoad).toHaveBeenCalledTimes(1);
  });

  it('inside a CField: the label names the box and the tree', async () => {
    wrapper = mount(
      {
        render: () =>
          h(CField, { label: 'Bucket', error: 'Pick one.' }, () =>
            h(CTreeSelect, { data: DATA, ariaLabel: 'Ignored' }),
          ),
      },
      { attachTo: document.body },
    );

    const box = wrapper.get('[role="combobox"]');
    const label = wrapper.get('label');

    expect(box.attributes('id')).toBe(label.attributes('for'));
    expect(box.attributes('aria-invalid')).toBe('true');
    expect(box.attributes('aria-describedby')).toBe(
      wrapper.get('.c-field__error').attributes('id'),
    );

    await keyOn(box.element, 'ArrowDown');
    await nextTick();
    expect(tree()!.getAttribute('aria-labelledby')).toBe(
      label.attributes('id'),
    );
    expect(tree()!.getAttribute('aria-label')).toBeNull();
  });
});

/**
 * Chromium sends `focusout` with no target as it takes a focused element
 * out of the page; jsdom, as WebKit, sends nothing.
 */
function blurOnRemoval(): () => void {
  const removeChild = Node.prototype.removeChild;

  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T) {
    const active = document.activeElement;

    if (active && child.contains(active)) {
      active.dispatchEvent(
        new FocusEvent('focusout', { bubbles: true, relatedTarget: null }),
      );
    }

    return removeChild.call(this, child) as T;
  };

  return () => {
    Node.prototype.removeChild = removeChild;
  };
}

describe.each([
  ['as WebKit, with no focusout', false],
  ['as Chromium, with a focusout', true],
])(
  'CTreeSelect when the app changes the rows under the focus, %s',
  (_, blurs) => {
    let undo: (() => void) | undefined;

    beforeEach(() => {
      undo = blurs ? blurOnRemoval() : undefined;
    });

    afterEach(() => undo?.());

    /** DATA anew, with `change` made to the copy. */
    function changed(change: (data: TreeNode[]) => void): TreeNode[] {
      const data = structuredClone(DATA);

      change(data);

      return data;
    }

    async function focusRow(key: Key) {
      await keyOn(control().element, 'ArrowDown');
      row(key).focus();
      expect(document.activeElement).toBe(row(key));
    }

    async function settle() {
      await flushPromises();
      await nextTick();
    }

    function panelOpen(): boolean {
      return document.body.querySelector('.c-tree-select__panel') !== null;
    }

    it('keeps the focus on its row, by key, drawn anew elsewhere', async () => {
      mountSelect({ defaultExpandAll: true });
      await focusRow('photos/2026/a.jpg');

      // a.jpg moves from 2026/ into backups/: a row of its own, drawn anew.
      await wrapper!.setProps({
        data: changed((data) => {
          const year = data[0]!.children![0]!;
          const file = year.children!.shift()!;

          data[1]!.children!.push(file);
        }),
      });
      await settle();

      expect(panelOpen()).toBe(true);
      expect(document.activeElement).toBe(row('photos/2026/a.jpg'));
      expect(row('photos/2026/a.jpg').getAttribute('aria-level')).toBe('2');
    });

    it('moves the focus to the next row shown when its row is gone, else the one before', async () => {
      mountSelect({ defaultExpandAll: true });
      await focusRow('photos/2026/a.jpg');

      await wrapper!.setProps({
        data: changed((data) => {
          data[0]!.children![0]!.children!.shift();
        }),
      });
      await settle();

      expect(panelOpen()).toBe(true);
      expect(document.activeElement).toBe(row('photos/2026/b.jpg'));

      // The last row taken out: the one before it.
      row('legacy').focus();
      await wrapper!.setProps({
        data: changed((data) => {
          data[0]!.children![0]!.children!.shift();
          data.pop();
        }),
      });
      await settle();

      expect(panelOpen()).toBe(true);
      expect(document.activeElement).toBe(row('backups'));
    });

    it('hands the focus to the folder a row is shut in', async () => {
      mountSelect({ defaultExpandAll: true });
      await focusRow('photos/2026/b.jpg');

      // The pointer shuts 2026/ and leaves the focus where it was.
      row('photos/2026/')
        .querySelector<HTMLElement>('.c-tree__chevron')!
        .click();
      await settle();

      expect(panelOpen()).toBe(true);
      expect(document.activeElement).toBe(row('photos/2026/'));
    });

    it('puts the focus in the field while loading, the panel open', async () => {
      mountSelect({ defaultExpandAll: true });
      await focusRow('photos/2026/a.jpg');

      await wrapper!.setProps({ loading: true });
      await settle();

      expect(panelOpen()).toBe(true);
      expect(tree()).toBeNull();
      expect(document.activeElement).toBe(control().element);
    });

    it('puts the focus in the field when no row is left, the panel open', async () => {
      mountSelect({ defaultExpandAll: true });
      await focusRow('backups');

      await wrapper!.setProps({ data: [] });
      await settle();

      expect(panelOpen()).toBe(true);
      expect(document.activeElement).toBe(control().element);
    });
  },
);

describe('CTreeSelect readonly', () => {
  it('stays focusable and marked but does not open or change', async () => {
    const changes = vi.fn();

    mountSelect({
      readonly: true,
      modelValue: 'backups',
      'onUpdate:modelValue': changes,
    });

    expect(control().attributes('aria-readonly')).toBe('true');
    expect(control().attributes('tabindex')).toBe('0');
    await keyOn(control().element, 'ArrowDown');
    await keyOn(control().element, 'Enter');
    await control().trigger('click');
    expect(control().attributes('aria-expanded')).toBe('false');
    expect(tree()).toBeNull();
    expect(changes).not.toHaveBeenCalled();
  });
});

// A CRUSH map of a root, ten hosts and fifty OSDs on each: 511 rows open.
// A row is 28 px and the panel shows 320.
describe('CTreeSelect with virtualScroll', () => {
  const CRUSH: TreeNode[] = [
    {
      key: 'default',
      label: 'default',
      children: Array.from({ length: 10 }, (_, host) => ({
        key: `host-${host}`,
        label: `ceph-${host}`,
        children: Array.from({ length: 50 }, (__, at) => ({
          key: `osd.${host * 50 + at}`,
          label: `osd.${host * 50 + at}`,
        })),
      })),
    },
  ];
  let undo: () => void;

  beforeEach(() => {
    undo = stubVirtualLayout({
      heightOf: () => 28,
      isBox: (element) => element.classList.contains('c-tree-select__panel'),
      viewHeight: 320,
    });
  });

  afterEach(() => undo());

  async function settle() {
    await flushPromises();
    await nextTick();
  }

  it('draws the rows in sight of the panel, and walks them all', async () => {
    mountSelect({ data: CRUSH, defaultExpandAll: true, virtualScroll: true });
    await keyOn(control().element, 'ArrowDown');
    await settle();

    const panel = document.body.querySelector('.c-tree-select__panel')!;

    // The panel scrolls the tree, not the tree itself.
    expect(tree()!.classList).not.toContain('c-tree--scroll');
    expect(drawnIndexes(panel).length).toBeLessThan(40);
    // The rows not drawn take their room: 511 rows of 28 px in all.
    expect(
      panel.querySelector<HTMLElement>('.c-tree__spacer')!.style.height,
    ).toBe(`${(511 - drawnIndexes(panel).length) * 28}px`);
    expect(document.activeElement).toBe(row('default'));

    await keyOn(row('default'), 'End');
    await settle();
    expect(document.activeElement).toBe(row('osd.499'));
    expect(row('osd.499').getAttribute('aria-level')).toBe('3');

    await keyOn(row('osd.499'), 'Home');
    await settle();
    await keyOn(row('default'), 'ArrowUp');
    expect(document.activeElement).toBe(control().element);
  });

  it('opened with a press, draws the pick far down and scrolls it into view', async () => {
    mountSelect({
      data: CRUSH,
      defaultExpandAll: true,
      virtualScroll: true,
      modelValue: 'osd.450',
    });

    const shown = await revealedBy(async () => {
      await pressOpen();
      await settle();
    });
    const panel = document.body.querySelector('.c-tree-select__panel')!;

    expect(drawnIndexes(panel).length).toBeLessThan(40);
    expect(shown).toContain(row('osd.450'));
    expect(document.activeElement).toBe(control().element);
  });

  it('Enter in the filter goes to the first match, wherever it is', async () => {
    mountSelect({
      data: CRUSH,
      defaultExpandAll: true,
      virtualScroll: true,
      filterable: true,
    });

    const input = wrapper!.get<HTMLInputElement>('input');

    await keyOn(input.element, 'ArrowDown');
    input.element.value = 'osd.42';
    await input.trigger('input');
    // A large tree filters after a pause in the typing.
    await new Promise((done) => setTimeout(done, 150));
    await settle();
    await keyOn(input.element, 'Enter');
    await settle();

    expect(document.activeElement).toBe(row('osd.42'));
  });

  it('with multiple and checkStrictly, checks a far row alone', async () => {
    mountSelect({
      data: CRUSH,
      defaultExpandAll: true,
      virtualScroll: true,
      multiple: true,
      checkStrictly: true,
      modelValue: [],
    });
    await keyOn(control().element, 'ArrowDown');
    await settle();
    await keyOn(row('default'), 'End');
    await settle();
    await keyOn(row('osd.499'), ' ');

    expect(model()).toEqual(['osd.499']);
    expect(row('osd.499').getAttribute('aria-checked')).toBe('true');
    expect(row('osd.499').getAttribute('aria-setsize')).toBe('50');
  });
});
