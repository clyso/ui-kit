import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import type { Key } from '../../../types/key';
import type { TreeNode } from '../../../types/tree';
import CField from '../../CField/CField.vue';
import CTreeSelect from '../CTreeSelect.vue';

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

  it('filters the tree and opens the folders on the way to a match', async () => {
    mountSelect({ filterable: true });

    const input = wrapper!.get<HTMLInputElement>('input');

    input.element.value = 'b.j';
    await input.trigger('input');
    await flushPromises();

    expect(labels()).toEqual(['photos', '2026/', 'b.jpg']);
    expect(document.body.querySelector('mark')?.textContent).toBe('b.j');

    input.element.value = 'zzz';
    await input.trigger('input');
    await flushPromises();
    expect(document.body.textContent).toContain('Nothing matches “zzz”');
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
