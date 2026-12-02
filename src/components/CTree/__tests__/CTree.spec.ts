import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import type { TreeNode } from '../../../types/tree';
import CField from '../../CField/CField.vue';
import CTree from '../CTree.vue';

enableAutoUnmount(afterEach);

const DATA: TreeNode[] = [
  {
    key: 'a',
    label: 'alpha',
    children: [
      { key: 'a1', label: 'one', suffix: '1 GiB' },
      { key: 'a2', label: 'two' },
    ],
  },
  { key: 'b', label: 'beta' },
  { key: 'c', label: 'gamma', disabled: true },
];

function mountTree(props: Record<string, unknown> = {}) {
  return mount(CTree, {
    props: { data: DATA, ariaLabel: 'Buckets', ...props },
    attachTo: document.body,
  });
}

function item(wrapper: ReturnType<typeof mountTree>, key: string) {
  return wrapper.get(`[data-key="${key}"]`);
}

function labels(wrapper: ReturnType<typeof mountTree>): string[] {
  return wrapper
    .findAll('[role="treeitem"]')
    .map((each) => each.get('.c-tree__label').text());
}

async function press(
  wrapper: ReturnType<typeof mountTree>,
  key: string,
): Promise<void> {
  const focused = document.activeElement as HTMLElement;

  focused.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  await flushPromises();
  await nextTick();
}

describe('CTree', () => {
  it('is a tree of items with levels, positions and states', () => {
    const wrapper = mountTree();
    const tree = wrapper.get('[role="tree"]');

    expect(tree.attributes('aria-label')).toBe('Buckets');
    expect(labels(wrapper)).toEqual(['alpha', 'beta', 'gamma']);

    const alpha = item(wrapper, 'a');

    expect(alpha.attributes('aria-level')).toBe('1');
    expect(alpha.attributes('aria-posinset')).toBe('1');
    expect(alpha.attributes('aria-setsize')).toBe('3');
    expect(alpha.attributes('aria-expanded')).toBe('false');
    expect(item(wrapper, 'b').attributes('aria-expanded')).toBeUndefined();
    expect(item(wrapper, 'c').attributes('aria-disabled')).toBe('true');
    // One Tab stop: the first row.
    expect(alpha.attributes('tabindex')).toBe('0');
    expect(item(wrapper, 'b').attributes('tabindex')).toBe('-1');
  });

  it('opens a folder and selects a row on click', async () => {
    const wrapper = mountTree();

    await item(wrapper, 'a').get('.c-tree__row').trigger('click');
    expect(labels(wrapper)).toEqual(['alpha', 'one', 'two', 'beta', 'gamma']);
    expect(wrapper.emitted('update:expandedKeys')?.at(-1)).toEqual([['a']]);
    expect(wrapper.emitted('expand')?.[0]?.[1]).toBe(true);

    await item(wrapper, 'a1').get('.c-tree__row').trigger('click');
    expect(wrapper.emitted('update:selectedKey')?.at(-1)).toEqual(['a1']);
    expect(item(wrapper, 'a1').attributes('aria-selected')).toBe('true');
    expect(item(wrapper, 'a1').get('.c-tree__meta').text()).toBe('1 GiB');

    // A disabled row is not selected.
    await item(wrapper, 'c').get('.c-tree__row').trigger('click');
    expect(wrapper.emitted('update:selectedKey')?.at(-1)).toEqual(['a1']);
  });

  it('walks the rows with the arrow keys, as the tree pattern does', async () => {
    const wrapper = mountTree();

    (item(wrapper, 'a').element as HTMLElement).focus();
    await press(wrapper, 'ArrowRight');
    expect(item(wrapper, 'a').attributes('aria-expanded')).toBe('true');

    await press(wrapper, 'ArrowRight');
    expect(document.activeElement).toBe(item(wrapper, 'a1').element);

    await press(wrapper, 'ArrowDown');
    expect(document.activeElement).toBe(item(wrapper, 'a2').element);

    await press(wrapper, 'ArrowLeft');
    expect(document.activeElement).toBe(item(wrapper, 'a').element);

    await press(wrapper, 'ArrowLeft');
    expect(item(wrapper, 'a').attributes('aria-expanded')).toBe('false');

    await press(wrapper, 'End');
    expect(document.activeElement).toBe(item(wrapper, 'c').element);

    await press(wrapper, 'Home');
    expect(document.activeElement).toBe(item(wrapper, 'a').element);

    await press(wrapper, 'g');
    expect(document.activeElement).toBe(item(wrapper, 'c').element);

    await press(wrapper, 'ArrowUp');
    await press(wrapper, 'Enter');
    expect(wrapper.emitted('update:selectedKey')?.at(-1)).toEqual(['b']);
  });

  it('moves the focus to the folder when it closes over the focused row', async () => {
    const wrapper = mountTree({ defaultExpandAll: true });

    (item(wrapper, 'a2').element as HTMLElement).focus();
    await item(wrapper, 'a').get('.c-tree__chevron').trigger('click');
    await nextTick();
    expect(item(wrapper, 'a').attributes('tabindex')).toBe('0');
  });

  it('loads a folder on first opening, and keeps it shut on failure', async () => {
    let fail = true;
    let finish: (nodes: TreeNode[]) => void = () => {};
    const wrapper = mountTree({
      data: [{ key: 'p', label: 'prefix', isLeaf: false }],
      onLoad: () =>
        fail
          ? Promise.reject(new Error('timeout'))
          : new Promise<TreeNode[]>((resolve) => {
              finish = resolve;
            }),
    });

    await item(wrapper, 'p').get('.c-tree__row').trigger('click');
    await flushPromises();
    expect(item(wrapper, 'p').attributes('aria-expanded')).toBe('false');

    fail = false;
    await item(wrapper, 'p').get('.c-tree__row').trigger('click');
    expect(item(wrapper, 'p').attributes('aria-busy')).toBe('true');
    finish([{ key: 'p/x', label: 'x.bin' }]);
    await flushPromises();
    expect(item(wrapper, 'p').attributes('aria-expanded')).toBe('true');
    expect(labels(wrapper)).toEqual(['prefix', 'x.bin']);
  });

  it('checks a folder with all it holds, and shows a part as mixed', async () => {
    const wrapper = mountTree({ checkable: true, defaultExpandAll: true });

    await item(wrapper, 'a1').get('.c-tree__check input').setValue(true);
    expect(item(wrapper, 'a').attributes('aria-checked')).toBe('mixed');
    expect(wrapper.emitted('update:checkedKeys')?.at(-1)).toEqual([['a1']]);

    await item(wrapper, 'a2').get('.c-tree__check input').setValue(true);
    expect(item(wrapper, 'a').attributes('aria-checked')).toBe('true');
    const keys = (wrapper.emitted('update:checkedKeys')?.at(-1)?.[0] ??
      []) as string[];

    expect([...keys].sort()).toEqual(['a', 'a1', 'a2']);

    await item(wrapper, 'a').get('.c-tree__check input').setValue(false);
    expect(wrapper.emitted('update:checkedKeys')?.at(-1)).toEqual([[]]);
    expect(item(wrapper, 'a1').attributes('aria-checked')).toBe('false');
  });

  it('a click on a box checks the row once and leaves the focus off the box', async () => {
    const wrapper = mountTree({ checkable: true, defaultExpandAll: true });
    const input = item(wrapper, 'a1').get<HTMLInputElement>(
      '.c-tree__check input',
    ).element;

    input.click();
    await nextTick();

    expect(wrapper.emitted('update:checkedKeys')).toEqual([[['a1']]]);
    expect(item(wrapper, 'a1').attributes('aria-checked')).toBe('true');
    expect(document.activeElement).not.toBe(input);
    // The click went to the box, not to the row.
    expect(wrapper.emitted('select')).toBeUndefined();
  });

  it('reads a row’s box from checkStateOf where it says', () => {
    const wrapper = mountTree({
      checkable: true,
      defaultExpandAll: true,
      checkStateOf: (node: TreeNode) =>
        node.key === 'a' ? 'mixed' : undefined,
      checkedKeys: ['b'],
    });

    expect(item(wrapper, 'a').attributes('aria-checked')).toBe('mixed');
    expect(item(wrapper, 'b').attributes('aria-checked')).toBe('true');
    expect(item(wrapper, 'a1').attributes('aria-checked')).toBe('false');
  });

  it('a click on a box moves the Tab stop and the focus to its row', async () => {
    const wrapper = mountTree({ checkable: true, defaultExpandAll: true });

    (item(wrapper, 'a').element as HTMLElement).focus();
    item(wrapper, 'a2').get<HTMLElement>('.c-tree__check').element.click();
    await flushPromises();

    expect(document.activeElement).toBe(item(wrapper, 'a2').element);
    expect(item(wrapper, 'a2').attributes('tabindex')).toBe('0');

    // Space now goes on from the clicked row: it unchecks a2.
    await press(wrapper, ' ');
    expect(item(wrapper, 'a2').attributes('aria-checked')).toBe('false');
  });

  it('a field around it does not reach its checkboxes', () => {
    const wrapper = mount(
      {
        render: () =>
          h(
            CField,
            { label: 'Buckets', error: 'Pick one.', required: true },
            () =>
              h(CTree, { data: DATA, checkable: true, ariaLabel: 'Buckets' }),
          ),
      },
      { attachTo: document.body },
    );
    const input = wrapper.get('.c-tree__check input');

    expect(input.attributes('aria-invalid')).toBeUndefined();
    expect(input.attributes('aria-describedby')).toBeUndefined();
    expect(input.attributes('required')).toBeUndefined();
  });

  it('never lists a disabled folder, nor one holding a disabled row unchecked', async () => {
    const wrapper = mountTree({
      checkable: true,
      defaultExpandAll: true,
      data: [
        {
          key: 'off',
          label: 'off',
          disabled: true,
          children: [{ key: 'off/1', label: 'one' }],
        },
        {
          key: 'host',
          label: 'host',
          children: [
            { key: 'osd.1', label: 'osd.1' },
            { key: 'osd.2', label: 'osd.2', disabled: true },
          ],
        },
      ],
    });

    await item(wrapper, 'off/1').get('.c-tree__check input').setValue(true);
    expect(wrapper.emitted('update:checkedKeys')?.at(-1)).toEqual([['off/1']]);

    await item(wrapper, 'osd.1').get('.c-tree__check input').setValue(true);
    expect(wrapper.emitted('update:checkedKeys')?.at(-1)).toEqual([
      ['off/1', 'osd.1'],
    ]);
    // Shown checked: all it can check is.
    expect(item(wrapper, 'host').attributes('aria-checked')).toBe('true');
  });

  it('follows bound keys from outside', async () => {
    const wrapper = mountTree({ expandedKeys: [], selectedKey: 'b' });

    expect(item(wrapper, 'b').attributes('aria-selected')).toBe('true');
    // The selected row holds the Tab stop.
    expect(item(wrapper, 'b').attributes('tabindex')).toBe('0');

    await wrapper.setProps({ expandedKeys: ['a'] });
    expect(labels(wrapper)).toContain('one');
  });

  it('says so when there is nothing to show', () => {
    const wrapper = mountTree({ data: [], emptyText: 'No buckets yet' });

    expect(wrapper.find('[role="tree"]').exists()).toBe(false);
    expect(wrapper.text()).toContain('No buckets yet');
  });

  it('passes a folder check down, to rows known and loaded later', async () => {
    let finish: (nodes: TreeNode[]) => void = () => {};
    const wrapper = mountTree({
      data: [{ key: 'l', label: 'lazy', isLeaf: false }, ...DATA],
      checkable: true,
      checkedKeys: ['a', 'l'],
      expandedKeys: ['a'],
      onLoad: () =>
        new Promise<TreeNode[]>((resolve) => {
          finish = resolve;
        }),
    });

    expect(item(wrapper, 'a1').attributes('aria-checked')).toBe('true');

    await wrapper.setProps({ expandedKeys: ['a', 'l'] });
    finish([{ key: 'l1', label: 'inside' }]);
    await flushPromises();
    expect(item(wrapper, 'l1').attributes('aria-checked')).toBe('true');
  });

  it('checks a row by its box without opening or selecting it', async () => {
    const wrapper = mountTree({ checkable: true });

    await item(wrapper, 'a').get('.c-tree__check').trigger('click');
    expect(item(wrapper, 'a').attributes('aria-expanded')).toBe('false');
    expect(wrapper.emitted('update:selectedKey')).toBeUndefined();
  });

  it('loads a folder that starts open', async () => {
    let calls = 0;
    const wrapper = mountTree({
      data: [{ key: 'p', label: 'prefix', isLeaf: false }],
      defaultExpandAll: true,
      onLoad: () => {
        calls += 1;

        return Promise.resolve([{ key: 'p/x', label: 'x.bin' }]);
      },
    });

    await flushPromises();
    expect(calls).toBe(1);
    expect(labels(wrapper)).toEqual(['prefix', 'x.bin']);
  });

  it('keeps a loading folder open while another one toggles', async () => {
    let finish: (nodes: TreeNode[]) => void = () => {};
    const wrapper = mountTree({
      data: [{ key: 'L', label: 'lazy', isLeaf: false }, ...DATA],
      defaultExpandAll: true,
      onLoad: () =>
        new Promise<TreeNode[]>((resolve) => {
          finish = resolve;
        }),
    });

    await item(wrapper, 'a').get('.c-tree__chevron').trigger('click');
    finish([{ key: 'L1', label: 'inside' }]);
    await flushPromises();
    expect(item(wrapper, 'L').attributes('aria-expanded')).toBe('true');
    expect(labels(wrapper)).toContain('inside');
  });

  it('fetches a folder once when onLoad returns nothing', async () => {
    let calls = 0;
    const wrapper = mountTree({
      data: [{ key: 'L', label: 'lazy', isLeaf: false }, ...DATA],
      onLoad: () => {
        calls += 1;

        return Promise.resolve();
      },
    });

    await item(wrapper, 'L').get('.c-tree__row').trigger('click');
    await flushPromises();
    await item(wrapper, 'a').get('.c-tree__chevron').trigger('click');
    await item(wrapper, 'a').get('.c-tree__chevron').trigger('click');
    await flushPromises();
    expect(calls).toBe(1);
  });

  it('loads a folder that was open before its node arrived', async () => {
    let calls = 0;
    const wrapper = mountTree({
      data: [],
      expandedKeys: ['L'],
      onLoad: () => {
        calls += 1;

        return Promise.resolve([{ key: 'L1', label: 'inside' }]);
      },
    });

    await wrapper.setProps({
      data: [{ key: 'L', label: 'lazy', isLeaf: false }],
    });
    await flushPromises();
    expect(calls).toBe(1);
    expect(labels(wrapper)).toContain('inside');
  });

  it('lists a folder full by keys from outside once a check is added', async () => {
    const wrapper = mountTree({
      data: [
        {
          key: 'R',
          label: 'root',
          children: [
            {
              key: 'A',
              label: 'folder',
              children: [
                { key: 'a1', label: 'one' },
                { key: 'a2', label: 'two' },
              ],
            },
            { key: 'B', label: 'leaf' },
          ],
        },
      ],
      checkable: true,
      defaultExpandAll: true,
      checkedKeys: ['a1', 'a2'],
    });

    await item(wrapper, 'B').get('.c-tree__check input').setValue(true);

    const keys = (wrapper.emitted('update:checkedKeys')?.at(-1)?.[0] ??
      []) as string[];

    expect([...keys].sort()).toEqual(['A', 'B', 'R', 'a1', 'a2']);
  });
});

describe('CTree, a third look', () => {
  it('still loads a folder when the data is refreshed meanwhile', async () => {
    let finish: (nodes: TreeNode[]) => void = () => {};
    const onLoad = () =>
      new Promise<TreeNode[]>((resolve) => {
        finish = resolve;
      });
    const wrapper = mount(CTree, {
      props: {
        data: [{ key: 'f', label: 'f', isLeaf: false }],
        expandedKeys: ['f'],
        onLoad,
      },
    });

    await flushPromises();
    await wrapper.setProps({ data: [{ key: 'f', label: 'f', isLeaf: false }] });
    finish([{ key: 'f1', label: 'f1' }]);
    await flushPromises();

    expect(wrapper.find('[data-key="f1"]').exists()).toBe(true);
  });

  it('keeps the focus in the tree when the focused row goes', async () => {
    const wrapper = mount(CTree, {
      props: {
        data: [{ key: 'p', label: 'p', children: [{ key: 'q', label: 'q' }] }],
        defaultExpandAll: true,
      },
      attachTo: document.body,
    });

    (wrapper.get('[data-key="q"]').element as HTMLElement).focus();
    await wrapper.get('[data-key="q"]').trigger('focus');
    await wrapper.setProps({ data: [{ key: 'p', label: 'p', children: [] }] });
    await flushPromises();

    expect(document.activeElement?.getAttribute('data-key')).toBe('p');
    wrapper.unmount();
  });
});

describe('CTree, as an app uses it', () => {
  it('opens every folder of data that arrives later', async () => {
    const wrapper = mount(CTree, {
      props: { data: [], defaultExpandAll: true },
    });

    await wrapper.setProps({
      data: [{ key: 'a', label: 'a', children: [{ key: 'b', label: 'b' }] }],
    });

    expect(wrapper.get('[data-key="a"]').attributes('aria-expanded')).toBe(
      'true',
    );
  });

  it('shows skeleton rows while it loads, and an empty slot of the app', () => {
    const loading = mount(CTree, { props: { data: [], loading: true } });
    const empty = mount(CTree, {
      props: { data: [] },
      slots: { empty: '<button>Create bucket</button>' },
    });

    expect(loading.find('[aria-busy="true"], .c-skeleton').exists()).toBe(true);
    expect(empty.text()).toBe('Create bucket');
  });
});

describe('CTree loading with rows', () => {
  it('keeps the rows, dimmed and inert under a spinner, as a table does', async () => {
    vi.useFakeTimers();

    const wrapper = mount(CTree, {
      props: {
        data: [
          { key: 'a', label: 'a' },
          { key: 'b', label: 'b' },
        ],
        loading: true,
        loadingLabel: 'Fetching buckets',
      },
      attrs: { id: 'buckets', 'aria-labelledby': 'buckets-label' },
    });
    const tree = () => wrapper.get('[role="tree"]');

    expect(wrapper.find('.c-skeleton').exists()).toBe(false);
    expect(wrapper.findAll('[role="treeitem"]')).toHaveLength(2);
    expect(tree().attributes('aria-busy')).toBe('true');
    expect(tree().attributes('id')).toBe('buckets');
    expect(tree().attributes('aria-labelledby')).toBe('buckets-label');

    // Past the delay a fast answer would have beaten.
    await vi.advanceTimersByTimeAsync(250);

    expect(tree().attributes('inert')).toBeDefined();
    expect(tree().classes()).toContain('c-tree--busy');
    expect(wrapper.get('[role="status"]').text()).toBe('Fetching buckets');

    await wrapper.setProps({ loading: false });
    await vi.advanceTimersByTimeAsync(400);

    expect(tree().attributes('inert')).toBeUndefined();
    expect(tree().attributes('aria-busy')).toBeUndefined();
    expect(wrapper.get('[role="status"]').text()).toBe('');

    vi.useRealTimers();
  });
});

describe('CTree with a store filled in place', () => {
  it('opens folders pushed into the data', async () => {
    const { reactive } = await import('vue');
    const data = reactive<TreeNode[]>([]);
    const wrapper = mount(CTree, { props: { data, defaultExpandAll: true } });

    data.push({ key: 'a', label: 'a', children: [{ key: 'b', label: 'b' }] });
    await flushPromises();

    expect(wrapper.get('[data-key="a"]').attributes('aria-expanded')).toBe(
      'true',
    );
  });
});
