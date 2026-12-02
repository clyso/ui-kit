import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { h } from 'vue';
import type { SidebarGroup } from '../../../types/sidebar';
import CSidebar from '../CSidebar.vue';

const docs: SidebarGroup[] = [
  {
    key: 'general',
    label: 'General',
    children: [
      { key: 'button', label: 'Button', href: '#/CButton', count: 3 },
      { key: 'icon', label: 'Icon', href: '#/CIcon' },
    ],
  },
];

describe('CSidebar row slots', () => {
  it('draws a row as before with no slots: icon, label, count', () => {
    const wrapper = mount(CSidebar, {
      props: {
        groups: [
          {
            key: 'g',
            children: [
              { key: 'a', label: 'Clusters', icon: 'clusters', count: 4 },
            ],
          },
        ],
      },
    });

    expect(wrapper.find('.c-sidebar-row__icon').exists()).toBe(true);
    expect(wrapper.find('.c-sidebar-row__count').text()).toBe('4');
  });

  it('takes a row’s end, label and start from slots', () => {
    const wrapper = mount(CSidebar, {
      props: { groups: docs, collapsible: false },
      slots: {
        'item-suffix': ({ item }: { item: { key: string | number } }) =>
          item.key === 'button' ? h('i', { class: 'dot' }) : null,
        'item-label': ({ item }: { item: { label: string } }) =>
          h('b', item.label),
      },
    });
    const rows = wrapper.findAll('.c-sidebar-row');

    expect(rows[0]?.find('.dot').exists()).toBe(true);
    expect(rows[0]?.find('.c-sidebar-row__count').exists()).toBe(false);
    expect(rows[1]?.find('b').text()).toBe('Icon');
  });

  it('keeps a row’s count where its end slot draws nothing', () => {
    const wrapper = mount(CSidebar, {
      props: { groups: docs, collapsible: false },
      slots: {
        'item-suffix': ({ item }: { item: { key: string | number } }) =>
          item.key === 'icon' ? h('i', { class: 'dot' }) : [],
      },
    });
    const rows = wrapper.findAll('.c-sidebar-row');

    expect(rows[0]?.find('.c-sidebar-row__count').text()).toBe('3');
    expect(rows[1]?.find('.dot').exists()).toBe(true);
  });

  it('warns about rows without an icon only in a menu that folds', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    mount(CSidebar, { props: { groups: docs, collapsible: false } });
    expect(spy).not.toHaveBeenCalled();

    mount(CSidebar, { props: { groups: docs } });
    expect(spy.mock.calls.flat().join(' ')).toContain(
      'rows without an icon in a menu that folds: button, icon',
    );
    spy.mockRestore();
  });
});

describe('CSidebar disabled rows', () => {
  it('shows a disabled row dimmed, not as a link or a button', () => {
    const wrapper = mount(CSidebar, {
      props: {
        collapsible: false,
        groups: [
          {
            key: 'g',
            children: [
              { key: 'tabs', label: 'Tabs', href: '#/CTabs' },
              { key: 'tree', label: 'Tree', href: '#/CTree', disabled: true },
            ],
          },
        ],
      },
    });
    const rows = wrapper.findAll('.c-sidebar-row');

    expect(rows[1]?.element.tagName).toBe('SPAN');
    expect(rows[1]?.attributes('aria-disabled')).toBe('true');
    expect(rows[1]?.attributes('href')).toBeUndefined();
    expect(rows[1]?.text()).toBe('Tree');
    expect(rows[0]?.element.tagName).toBe('A');
  });
});
