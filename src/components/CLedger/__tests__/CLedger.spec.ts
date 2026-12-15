import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import type { LedgerRecord } from '../../../types/ledger';
import CLedger from '../CLedger.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

const actor = { name: 'Camila Ortega' };
const ENTRIES: LedgerRecord[] = [
  {
    id: 'a',
    at: 1000,
    impact: 'routine',
    action: 'Rotate',
    target: 'key',
    actor,
  },
  {
    id: 'b',
    at: 3000,
    impact: 'destructive',
    action: 'Delete',
    target: 'bucket',
    actor,
  },
  {
    id: 'c',
    at: 2000,
    impact: 'high',
    action: 'Update',
    target: 'policy',
    actor,
  },
  {
    id: 'd',
    at: 500,
    impact: 'routine',
    action: 'Reconcile',
    target: 'buckets',
    actor: { name: 'flux-cd', bot: true },
  },
];

const targets = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('.c-ledger-entry__target').map((each) => each.text());

describe('CLedger', () => {
  it('lists the entries newest first', () => {
    const wrapper = mount(CLedger, { props: { data: ENTRIES } });

    expect(targets(wrapper)).toEqual(['bucket', 'policy', 'key', 'buckets']);
  });

  it('filters by class and by bots', async () => {
    const wrapper = mount(CLedger, {
      props: { data: ENTRIES, filter: 'destructive' },
    });

    expect(targets(wrapper)).toEqual(['bucket']);

    await wrapper.setProps({ filter: 'config' });
    expect(targets(wrapper)).toEqual(['policy']);

    await wrapper.setProps({ filter: 'bots' });
    expect(targets(wrapper)).toEqual(['buckets']);
  });

  it('changes the filter from its switch', async () => {
    const wrapper = mount(CLedger, { props: { data: ENTRIES } });
    const bots = wrapper
      .findAll('.c-ledger__filter button, .c-ledger__filter input')
      .find(
        (each) =>
          each.text() === 'Bots' ||
          each.element.closest('label')?.textContent?.trim() === 'Bots',
      );

    await bots?.trigger(bots.element.tagName === 'INPUT' ? 'change' : 'click');

    expect(wrapper.emitted('update:filter')?.[0]).toEqual(['bots']);
  });

  it('passes the class words to its entries', () => {
    const wrapper = mount(CLedger, {
      props: {
        data: ENTRIES,
        labels: { destructive: 'Destruktiv', high: 'Hohe Wirkung' },
      },
    });

    expect(
      wrapper.findAll('.c-ledger-entry__sr').map((sr) => sr.text()),
    ).toEqual(['Destruktiv', 'Hohe Wirkung', 'Routine', 'Routine']);
  });

  it('says so when nothing matches', () => {
    const wrapper = mount(CLedger, {
      props: { data: [], labels: { empty: 'Leer' } },
    });

    expect(wrapper.find('ol').exists()).toBe(false);
    expect(wrapper.get('.c-ledger__empty').text()).toBe('Leer');
  });

  it('selects an entry when selectable', async () => {
    const wrapper = mount(CLedger, {
      props: { data: ENTRIES, selectable: true },
    });

    await wrapper.findAll('.c-ledger-entry__open')[1].trigger('click');

    expect(wrapper.emitted('update:selectedKey')?.[0]).toEqual(['c']);
    expect(wrapper.emitted('select')?.[0]).toEqual([ENTRIES[2]]);

    await wrapper.setProps({ selectedKey: 'c' });
    expect(wrapper.findAll('.c-ledger-entry')[1].classes()).toContain(
      'c-ledger-entry--selected',
    );
  });

  it('gives each entry an anchor with idPrefix', () => {
    const wrapper = mount(CLedger, {
      props: { data: ENTRIES, idPrefix: 'ledger-' },
    });

    expect(wrapper.find('#ledger-b').exists()).toBe(true);
    expect(
      mount(CLedger, { props: { data: ENTRIES } })
        .find('li[id]')
        .exists(),
    ).toBe(false);
  });

  it('hides the head with no title and no filter', () => {
    const wrapper = mount(CLedger, {
      props: { data: ENTRIES, showFilter: false },
    });

    expect(wrapper.find('header').exists()).toBe(false);
  });

  it('stands skeleton entries in for the first records, the head in place', () => {
    const wrapper = mount(CLedger, {
      props: { data: [], title: 'Trust ledger', loading: true },
    });
    const skeleton = wrapper.get('.c-ledger > .c-skeleton');

    expect(skeleton.attributes('aria-busy')).toBe('true');
    expect(skeleton.get('.c-skeleton__sr').text()).toBe('Loading');
    expect(wrapper.get('header').text()).toContain('Trust ledger');
    expect(wrapper.find('ol').exists()).toBe(false);
    expect(wrapper.find('.c-ledger__empty').exists()).toBe(false);
  });

  it('keeps its entries through a refresh, the filter live', async () => {
    vi.useFakeTimers();

    try {
      const wrapper = mount(CLedger, { props: { data: ENTRIES } });

      await wrapper.setProps({ loading: true });

      const content = wrapper.get('.c-loading__content');

      expect(wrapper.find('.c-skeleton').exists()).toBe(false);
      expect(targets(wrapper)).toEqual(['bucket', 'policy', 'key', 'buckets']);
      expect(content.attributes('aria-busy')).toBe('true');

      vi.advanceTimersByTime(200);
      await nextTick();
      expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
      expect(content.attributes('inert')).toBeDefined();
      expect(wrapper.get('[role="status"]').text()).toBe('Loading');
      // The head is not part of what is busy.
      expect(content.find('.c-ledger__filter').exists()).toBe(false);
      expect(
        wrapper.get('header').element.closest('[inert], [aria-busy]'),
      ).toBeNull();

      await wrapper.setProps({ loading: false });
      vi.advanceTimersByTime(300);
      await nextTick();
      expect(content.attributes('aria-busy')).toBeUndefined();
      expect(wrapper.find('.c-loading-veil').exists()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('CLedger locale', () => {
  it('writes its filter and empty state in the provided locale’s words', () => {
    const words = extendLocale(en, {
      ledger: { filter: 'Filter by', empty: 'No entries' },
    });
    const wrapper = mount(() =>
      h(CConfigProvider, { locale: words }, () => h(CLedger, { data: [] })),
    );

    expect(wrapper.find('[aria-label="Filter by"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('No entries');
    wrapper.unmount();
  });
});
