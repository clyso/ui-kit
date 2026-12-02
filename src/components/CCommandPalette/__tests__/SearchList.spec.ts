import { mount } from '@vue/test-utils';
import { beforeAll, describe, expect, it } from 'vitest';
import type { SelectEntry } from '../../../types/select';
import CSearchList from '../SearchList.vue';

const CLUSTERS: SelectEntry[] = [
  {
    type: 'group',
    key: 'recent',
    label: 'Recent',
    children: [
      { value: 'production', label: 'Production', description: 'Frankfurt' },
    ],
  },
  {
    type: 'group',
    key: 'all',
    label: 'All clusters',
    children: [
      { value: 'backup', label: 'Backup', description: 'Stockholm' },
      { value: 'lab', label: 'Lab', disabled: true },
      { value: 'media', label: 'Media', description: 'New York' },
    ],
  },
];

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
});

function labels(wrapper: ReturnType<typeof mount>): string[] {
  return wrapper.findAll('[role="option"]').map((row) => row.text());
}

describe('CSearchList', () => {
  it('lists every row under its group, the current one ticked and lit', () => {
    const wrapper = mount(CSearchList, {
      props: { options: CLUSTERS, modelValue: 'backup' },
    });
    const input = wrapper.get('input');
    const active = input.attributes('aria-activedescendant');

    expect(wrapper.findAll('[role="group"]')).toHaveLength(2);
    expect(wrapper.get('[aria-selected="true"]').text()).toContain('Backup');
    expect(wrapper.get(`#${active}`).text()).toContain('Backup');
  });

  it('searches the label and the description, keeping a matching group', async () => {
    const wrapper = mount(CSearchList, { props: { options: CLUSTERS } });

    await wrapper.get('input').setValue('stock');

    expect(labels(wrapper)).toEqual(['BackupStockholm']);
    expect(wrapper.findAll('[role="group"]')).toHaveLength(1);
    expect(wrapper.emitted('update:search')?.at(-1)).toEqual(['stock']);
  });

  it('walks the enabled rows with the arrows and picks with Enter', async () => {
    const wrapper = mount(CSearchList, { props: { options: CLUSTERS } });
    const input = wrapper.get('input');

    await input.trigger('keydown', { key: 'ArrowDown' });
    await input.trigger('keydown', { key: 'ArrowDown' });
    await input.trigger('keydown', { key: 'Enter' });

    expect(wrapper.emitted('select')?.[0]?.[0]).toBe('media');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['media']);
  });

  it('ignores a disabled row and says when nothing matches', async () => {
    const wrapper = mount(CSearchList, { props: { options: CLUSTERS } });

    await wrapper.findAll('[role="option"]')[2]?.trigger('click');
    expect(wrapper.emitted('select')).toBeUndefined();

    await wrapper.get('input').setValue('tokyo');
    expect(wrapper.text()).toContain('Nothing matches “tokyo”');
  });

  it('takes a filter of the app’s own', async () => {
    const wrapper = mount(CSearchList, {
      props: {
        options: CLUSTERS,
        filterMethod: (option, search) => option.label.startsWith(search),
      },
    });

    await wrapper.get('input').setValue('M');

    expect(labels(wrapper)).toEqual(['MediaNew York']);
  });

  it('leaves keys that pick a word in an input method alone', async () => {
    const wrapper = mount(CSearchList, { props: { options: CLUSTERS } });
    const input = wrapper.get('input');

    await input.trigger('keydown', { key: 'Enter', isComposing: true });

    expect(wrapper.emitted('select')).toBeUndefined();
  });

  it('walks past an option listed in two groups', async () => {
    const backup = { value: 'backup', label: 'Backup' };
    const wrapper = mount(CSearchList, {
      props: {
        options: [
          { type: 'group', key: 'recent', label: 'Recent', children: [backup] },
          {
            type: 'group',
            key: 'all',
            label: 'All',
            children: [backup, { value: 'media', label: 'Media' }],
          },
        ],
      },
    });
    const input = wrapper.get('input');

    await input.trigger('keydown', { key: 'ArrowDown' });
    await input.trigger('keydown', { key: 'ArrowDown' });

    expect(wrapper.findAll('.c-search-list__option--active')).toHaveLength(1);
    expect(wrapper.get('.c-search-list__option--active').text()).toBe('Media');
    expect(
      new Set(
        wrapper.findAll('[role="option"]').map((row) => row.attributes('id')),
      ).size,
    ).toBe(3);
  });

  it('keeps the cursor on its row when the options are refreshed', async () => {
    const wrapper = mount(CSearchList, { props: { options: CLUSTERS } });

    await wrapper.get('input').trigger('keydown', { key: 'ArrowDown' });
    await wrapper.setProps({ options: structuredClone(CLUSTERS) });

    expect(wrapper.get('.c-search-list__option--active').text()).toContain(
      'Backup',
    );
  });

  it('says the list is empty without quoting nothing', () => {
    const wrapper = mount(CSearchList, { props: { options: [] } });

    expect(wrapper.get('.c-search-list__empty').text()).toBe(
      'Nothing here yet',
    );
  });

  it('puts the cursor on the first result when results for the typing arrive', async () => {
    const alpha = { value: 'alpha', label: 'Alpha' };
    const gamma = { value: 'gamma', label: 'Gamma' };
    const wrapper = mount(CSearchList, {
      props: {
        options: [alpha, { value: 'beta', label: 'Beta' }, gamma],
        filterMethod: () => true,
      },
    });

    await wrapper.get('input').setValue('ga');
    await wrapper.setProps({ options: [gamma, alpha] });

    expect(wrapper.get('.c-search-list__option--active').text()).toBe('Gamma');
  });

  it('shows the recent rows while nothing is typed, and drops one on request', async () => {
    const recent = [
      { value: 'media', label: 'Media', icon: 'cluster' as const },
    ];
    const wrapper = mount(CSearchList, {
      props: { options: CLUSTERS, recent, recentText: 'Recent pages' },
    });

    expect(wrapper.find('.c-search-list__group').text()).toBe('Recent pages');
    expect(wrapper.findAll('.c-search-list__option--recent')).toHaveLength(1);

    await wrapper.get('.c-search-list__remove').trigger('click');
    expect(wrapper.emitted('remove-recent')?.[0]?.[0]).toBe('media');

    await wrapper.get('input').setValue('med');
    expect(wrapper.findAll('.c-search-list__option--recent')).toHaveLength(0);
  });

  it("shows a row's shortcut, and no tick when unbound", () => {
    const wrapper = mount(CSearchList, {
      props: {
        options: [{ value: 'r', label: 'Refresh', shortcut: 'mod+r' }],
        size: 'sm',
      },
    });

    expect(wrapper.find('.c-search-list__shortcut').exists()).toBe(true);
    expect(wrapper.find('.c-search-list__tick').exists()).toBe(false);
    expect(wrapper.classes()).toContain('c-search-list--sm');
  });

  it('marks what was typed', async () => {
    const wrapper = mount(CSearchList, { props: { options: CLUSTERS } });

    await wrapper.get('input').setValue('ack');

    expect(wrapper.get('mark.c-match').text()).toBe('ack');
  });

  it('draws every row it is given, ungrouped ones in one section', () => {
    const many = Array.from({ length: 120 }, (_, i) => ({
      value: i,
      label: `cluster-${i}`,
    }));
    const wrapper = mount(CSearchList, { props: { options: many } });

    expect(wrapper.findAll('[role="option"]')).toHaveLength(120);
    expect(wrapper.findAll('.c-search-list__section')).toHaveLength(1);
  });

  it('drops the lit recent row on Delete while nothing is typed', async () => {
    const recent = [{ value: 'media', label: 'Media' }];
    const wrapper = mount(CSearchList, {
      props: { options: CLUSTERS, recent },
    });

    await wrapper.get('input').trigger('keydown', { key: 'Delete' });

    expect(wrapper.emitted('remove-recent')?.[0]?.[0]).toBe('media');
  });
});
