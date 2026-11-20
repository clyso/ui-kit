import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import type { LedgerRecord } from '../../../types/ledger';
import CLedger from '../CLedger.vue';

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
    const wrapper = mount(CLedger, { props: { entries: ENTRIES } });

    expect(targets(wrapper)).toEqual(['bucket', 'policy', 'key', 'buckets']);
  });

  it('filters by class and by bots', async () => {
    const wrapper = mount(CLedger, {
      props: { entries: ENTRIES, filter: 'destructive' },
    });

    expect(targets(wrapper)).toEqual(['bucket']);

    await wrapper.setProps({ filter: 'config' });
    expect(targets(wrapper)).toEqual(['policy']);

    await wrapper.setProps({ filter: 'bots' });
    expect(targets(wrapper)).toEqual(['buckets']);
  });

  it('changes the filter from its switch', async () => {
    const wrapper = mount(CLedger, { props: { entries: ENTRIES } });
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
        entries: ENTRIES,
        labels: { destructive: 'Destruktiv', high: 'Hohe Wirkung' },
      },
    });

    expect(
      wrapper.findAll('.c-ledger-entry__sr').map((sr) => sr.text()),
    ).toEqual(['Destruktiv', 'Hohe Wirkung', 'Routine', 'Routine']);
  });

  it('says so when nothing matches', () => {
    const wrapper = mount(CLedger, {
      props: { entries: [], labels: { empty: 'Leer' } },
    });

    expect(wrapper.find('ol').exists()).toBe(false);
    expect(wrapper.get('.c-ledger__empty').text()).toBe('Leer');
  });

  it('selects an entry when selectable', async () => {
    const wrapper = mount(CLedger, {
      props: { entries: ENTRIES, selectable: true },
    });

    await wrapper.findAll('.c-ledger-entry__open')[1].trigger('click');

    expect(wrapper.emitted('update:selected')?.[0]).toEqual(['c']);
    expect(wrapper.emitted('select')?.[0]).toEqual([ENTRIES[2]]);

    await wrapper.setProps({ selected: 'c' });
    expect(wrapper.findAll('.c-ledger-entry')[1].classes()).toContain(
      'c-ledger-entry--selected',
    );
  });

  it('gives each entry an anchor with idPrefix', () => {
    const wrapper = mount(CLedger, {
      props: { entries: ENTRIES, idPrefix: 'ledger-' },
    });

    expect(wrapper.find('#ledger-b').exists()).toBe(true);
    expect(
      mount(CLedger, { props: { entries: ENTRIES } })
        .find('li[id]')
        .exists(),
    ).toBe(false);
  });

  it('hides the head with no title and no filter', () => {
    const wrapper = mount(CLedger, {
      props: { entries: ENTRIES, filterable: false },
    });

    expect(wrapper.find('header').exists()).toBe(false);
  });
});
