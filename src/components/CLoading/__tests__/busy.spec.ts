import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, ref, type Component } from 'vue';
import type { TableColumn } from '../../../types/table';
import CDataTable from '../../CDataTable/CDataTable.vue';
import CDateTimePicker from '../../CDateTimePicker/CDateTimePicker.vue';
import CDropdown from '../../CDropdown/CDropdown.vue';
import CPopover from '../../CPopover/CPopover.vue';
import CTreeSelect from '../../CTreeSelect/CTreeSelect.vue';
import CLoading from '../CLoading.vue';

const OPTIONS = [{ key: 'edit', label: 'Edit' }];

// A dropdown whose open state the test reads, inside whatever wraps it.
function dropdown(open: { value: boolean }) {
  return h(
    CDropdown,
    {
      options: OPTIONS,
      show: open.value,
      'onUpdate:show': (value: boolean) => (open.value = value),
    },
    () => h('button', { type: 'button', class: 'trigger' }, 'Actions'),
  );
}

describe('a busy block and what floats out of it', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('closes a dropdown opened inside CLoading, and holds its trigger', async () => {
    const loading = ref(false);
    const open = ref(true);
    const wrapper = mount(
      defineComponent(
        () => () =>
          h(CLoading, { loading: loading.value, showDelay: 0 }, () =>
            dropdown(open),
          ),
      ),
      { attachTo: document.body },
    );

    await flushPromises();
    expect(document.querySelector('[role="menu"]')).not.toBeNull();
    (document.querySelector('[role="menuitem"]') as HTMLElement).focus();

    loading.value = true;
    await nextTick();

    expect(open.value).toBe(false);
    expect(document.activeElement).toBe(wrapper.find('.c-loading').element);

    vi.advanceTimersByTime(300);
    loading.value = false;
    await nextTick();
    await nextTick();

    expect(document.activeElement).toBe(wrapper.find('.trigger').element);
    wrapper.unmount();
  });

  it('closes a date picker’s panel, the focus back in its field', async () => {
    const loading = ref(false);
    const wrapper = mount(
      defineComponent(
        () => () =>
          h(CLoading, { loading: loading.value, showDelay: 0 }, () =>
            h(CDateTimePicker, { ariaLabel: 'Date', modelValue: '2026-09-24' }),
          ),
      ),
      { attachTo: document.body },
    );
    const panel = () => document.body.querySelector('.c-dtp__panel');
    const field = wrapper.get('input').element;

    await wrapper.get('input').trigger('click');
    await flushPromises();
    expect(panel()).not.toBeNull();
    // The keyboard in the panel: the focus is out of the field.
    panel()!.querySelector<HTMLButtonElement>('button')!.focus();

    loading.value = true;
    await nextTick();
    await flushPromises();

    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(wrapper.find('.c-loading').element);

    vi.advanceTimersByTime(300);
    loading.value = false;
    await nextTick();
    await nextTick();

    expect(document.activeElement).toBe(field);
    wrapper.unmount();
  });

  it('closes a tree select’s panel, the focus back in its field', async () => {
    Element.prototype.scrollIntoView = () => undefined;

    const loading = ref(false);
    const wrapper = mount(
      defineComponent(
        () => () =>
          h(CLoading, { loading: loading.value, showDelay: 0 }, () =>
            h(CTreeSelect, {
              ariaLabel: 'Location',
              data: [
                { key: 'photos', label: 'photos', children: [] },
                { key: 'backups', label: 'backups', children: [] },
              ],
            }),
          ),
      ),
      { attachTo: document.body },
    );
    const tree = () => document.body.querySelector('[role="tree"]');
    const field = wrapper.get('[role="combobox"]').element as HTMLElement;

    field.focus();
    field.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        cancelable: true,
      }),
    );
    await flushPromises();
    expect(tree()).not.toBeNull();
    tree()!.querySelector<HTMLElement>('[role="treeitem"]')!.focus();
    expect(tree()!.contains(document.activeElement)).toBe(true);

    loading.value = true;
    await nextTick();
    await flushPromises();

    expect(tree()).toBeNull();
    expect(document.activeElement).toBe(wrapper.find('.c-loading').element);

    vi.advanceTimersByTime(300);
    loading.value = false;
    await nextTick();
    await nextTick();

    expect(document.activeElement).toBe(field);
    wrapper.unmount();
  });

  it('closes a popover opened inside CLoading', async () => {
    const loading = ref(false);
    const open = ref(true);
    const wrapper = mount(
      defineComponent(
        () => () =>
          h(CLoading, { loading: loading.value, showDelay: 0 }, () =>
            h(
              CPopover,
              {
                show: open.value,
                trigger: 'click',
                'onUpdate:show': (value: boolean) => (open.value = value),
              },
              {
                default: () => h('button', { type: 'button' }, 'Info'),
                content: () => 'Details',
              },
            ),
          ),
      ),
      { attachTo: document.body },
    );

    await flushPromises();
    loading.value = true;
    await nextTick();

    expect(open.value).toBe(false);
    wrapper.unmount();
  });

  it('leaves a dropdown outside the busy part open', async () => {
    const loading = ref(false);
    const open = ref(true);
    const wrapper = mount(
      defineComponent(
        () => () =>
          h('div', [
            dropdown(open),
            h(
              CLoading,
              { loading: loading.value, showDelay: 0 },
              () => 'Chart',
            ),
          ]),
      ),
      { attachTo: document.body },
    );

    await flushPromises();
    loading.value = true;
    await nextTick();

    expect(open.value).toBe(true);
    wrapper.unmount();
  });

  it('closes a row’s dropdown when a table refreshes, not the header’s', async () => {
    interface Row {
      id: string;
      name: string;
    }

    const loading = ref(false);
    const rowOpen = ref(true);
    const headOpen = ref(true);
    const columns: TableColumn<Row>[] = [
      { key: 'name', label: 'Name' },
      { key: 'actions', type: 'actions' },
    ];
    const wrapper = mount(
      defineComponent(
        () => () =>
          h(
            CDataTable as unknown as Component,
            {
              columns,
              data: [{ id: 'a', name: 'Photos' }],
              rowKey: 'id',
              loading: loading.value,
            },
            {
              'head-name': () => dropdown(headOpen),
              'cell-actions': () => dropdown(rowOpen),
            },
          ),
      ),
      { attachTo: document.body },
    );

    await flushPromises();
    loading.value = true;
    await nextTick();
    vi.advanceTimersByTime(200);
    await nextTick();

    expect(rowOpen.value).toBe(false);
    expect(headOpen.value).toBe(true);
    wrapper.unmount();
  });

  it('tells the inner content it is not spun over when the outer spinner is drawn', async () => {
    const wrapper = mount(
      defineComponent(
        () => () =>
          h(CLoading, { loading: true, showDelay: 0 }, () =>
            h(
              CLoading,
              { loading: true, showDelay: 0 },
              {
                default: ({ spinning }: { spinning: boolean }) =>
                  h('p', spinning ? 'aside' : 'here'),
              },
            ),
          ),
      ),
    );

    await nextTick();
    expect(wrapper.findAll('.c-loading-veil')).toHaveLength(1);
    expect(wrapper.find('p').text()).toBe('here');
    wrapper.unmount();
  });

  it('draws one spinner for a busy CLoading inside a busy CLoading', async () => {
    const outer = ref(false);
    const inner = ref(false);
    const wrapper = mount(
      defineComponent(
        () => () =>
          h(
            CLoading,
            { loading: outer.value, showDelay: 0, label: 'Saving' },
            () =>
              h(
                CLoading,
                { loading: inner.value, showDelay: 0, label: 'Loading' },
                () => h('button', { type: 'button' }, 'Save'),
              ),
          ),
      ),
      { attachTo: document.body },
    );
    const button = wrapper.find('button').element as HTMLButtonElement;

    button.focus();
    inner.value = true;
    await nextTick();
    outer.value = true;
    await nextTick();

    expect(wrapper.findAll('.c-loading-veil')).toHaveLength(1);
    expect(wrapper.find('.c-loading-veil__label').text()).toBe('Saving');
    // The inner one stays inert and dimmed under the outer one.
    expect(wrapper.findAll('[inert]')).toHaveLength(2);

    const roots = wrapper.findAll('.c-loading');

    // The outer took over the inner's hold.
    expect(document.activeElement).toBe(roots[0]!.element);
    expect(roots[1]!.attributes('tabindex')).toBeUndefined();

    vi.advanceTimersByTime(300);
    inner.value = false;
    await nextTick();
    await nextTick();
    outer.value = false;
    await nextTick();
    await nextTick();

    expect(document.activeElement).toBe(button);
    expect(roots[0]!.attributes('tabindex')).toBeUndefined();
    wrapper.unmount();
  });

  it('hands the focus to a busy block inside when the outer one ends first', async () => {
    const outer = ref(false);
    const inner = ref(false);
    const wrapper = mount(
      defineComponent(
        () => () =>
          h(CLoading, { loading: outer.value, showDelay: 0 }, () =>
            h(CLoading, { loading: inner.value, showDelay: 0 }, () =>
              h('button', { type: 'button' }, 'Save'),
            ),
          ),
      ),
      { attachTo: document.body },
    );
    const button = wrapper.find('button').element as HTMLButtonElement;
    const roots = wrapper.findAll('.c-loading');

    button.focus();
    outer.value = true;
    inner.value = true;
    await nextTick();

    vi.advanceTimersByTime(300);
    outer.value = false;
    await nextTick();
    await nextTick();

    expect(document.activeElement).toBe(roots[1]!.element);

    inner.value = false;
    await nextTick();
    await nextTick();

    expect(document.activeElement).toBe(button);
    wrapper.unmount();
  });

  it('gives nothing back when the user moved the focus meanwhile', async () => {
    const loading = ref(false);
    const wrapper = mount(
      defineComponent(
        () => () =>
          h('div', [
            h(CLoading, { loading: loading.value, showDelay: 0 }, () =>
              h('button', { type: 'button', class: 'inside' }, 'Save'),
            ),
            h('button', { type: 'button', class: 'outside' }, 'Help'),
          ]),
      ),
      { attachTo: document.body },
    );
    const root = wrapper.find('.c-loading').element as HTMLElement;

    (wrapper.find('.inside').element as HTMLElement).focus();
    loading.value = true;
    await nextTick();
    expect(document.activeElement).toBe(root);

    // A click on blank page: the focus goes to the body, in this window.
    vi.spyOn(document, 'hasFocus').mockReturnValue(true);
    root.blur();
    expect(root.hasAttribute('tabindex')).toBe(false);

    vi.advanceTimersByTime(300);
    loading.value = false;
    await nextTick();
    await nextTick();

    expect(document.activeElement).toBe(document.body);
    wrapper.unmount();
  });

  it('keeps the hold through a switch to another window', async () => {
    const loading = ref(false);
    const wrapper = mount(
      defineComponent(
        () => () =>
          h(CLoading, { loading: loading.value, showDelay: 0 }, () =>
            h('button', { type: 'button' }, 'Save'),
          ),
      ),
      { attachTo: document.body },
    );
    const root = wrapper.find('.c-loading').element as HTMLElement;
    const button = wrapper.find('button').element as HTMLButtonElement;

    button.focus();
    loading.value = true;
    await nextTick();

    vi.spyOn(document, 'hasFocus').mockReturnValue(false);
    root.blur();
    expect(root.getAttribute('tabindex')).toBe('-1');

    // Back in the window, the browser gives the focus back to the holder.
    root.focus();
    vi.advanceTimersByTime(300);
    loading.value = false;
    await nextTick();
    await nextTick();

    expect(document.activeElement).toBe(button);
    wrapper.unmount();
  });
});
