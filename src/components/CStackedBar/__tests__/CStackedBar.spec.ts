import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import CStackedBar from '../CStackedBar.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

describe('CStackedBar', () => {
  it('folds the rest of the categories into Other, last', () => {
    const wrapper = mount(CStackedBar, {
      props: {
        title: 'Capacity by pool',
        data: [
          { label: 'b', value: 24 },
          { label: 'a', value: 58 },
          { label: 'c', value: 12 },
          { label: 'd', value: 4 },
          { label: 'e', value: 2 },
        ],
      },
    });
    const key = wrapper
      .findAll('.c-stacked-bar__key-item')
      .map((li) => li.text());

    expect(key).toEqual(['58%a', '24%b', '12%c', '6%Other']);
    expect(wrapper.get('[role="application"]').attributes('aria-label')).toBe(
      'Capacity by pool: a 58%, 58; b 24%, 24; c 12%, 12; Other 6%, 6. Use the arrow keys to read the values.',
    );
  });

  it('keeps ordered ranges in their order', () => {
    const wrapper = mount(CStackedBar, {
      props: {
        type: 'sequence',
        data: [
          { label: 'small', value: 1 },
          { label: 'large', value: 3 },
        ],
      },
    });

    expect(
      wrapper.findAll('.c-stacked-bar__cat').map((each) => each.text()),
    ).toEqual(['small', 'large']);
  });

  it('says so when the total is nothing', () => {
    const wrapper = mount(CStackedBar, {
      props: { data: [{ label: 'a', value: 0 }], emptyText: 'Empty pool' },
    });

    expect(wrapper.text()).toContain('Empty pool');
  });

  it('reads a sliver as <1% and folds ranges past five into the fifth', () => {
    const tiny = mount(CStackedBar, {
      props: {
        data: [
          { label: 'a', value: 9990 },
          { label: 'b', value: 5 },
          { label: 'c', value: 5 },
        ],
      },
    });

    expect(tiny.findAll('.c-stacked-bar__pct').map((e) => e.text())).toEqual([
      '>99%',
      '<1%',
      '<1%',
    ]);

    const ranges = mount(CStackedBar, {
      props: {
        type: 'sequence',
        data: [1, 2, 3, 4, 5, 6, 7].map((n) => ({ label: `r${n}`, value: 1 })),
      },
    });

    expect(ranges.findAll('.c-stacked-bar__cat').map((e) => e.text())).toEqual([
      'r1',
      'r2',
      'r3',
      'r4',
      'Other',
    ]);
    expect(ranges.findAll('.c-stacked-bar__pct').at(-1)?.text()).toBe('43%');
  });

  it('resizes its parts when the values change', async () => {
    const wrapper = mount(CStackedBar, {
      props: {
        data: [
          { label: 'a', value: 10 },
          { label: 'b', value: 10 },
        ],
      },
    });

    await wrapper.setProps({
      data: [
        { label: 'a', value: 30 },
        { label: 'b', value: 10 },
      ],
    });
    expect(
      (wrapper.get('.c-stacked-bar__seg').element as HTMLElement).style
        .flexGrow,
    ).toBe('75');
  });
});

describe('CStackedBar, a third look', () => {
  it('fills the bar with parts under one', () => {
    const wrapper = mount(CStackedBar, {
      props: {
        data: [
          { label: 'a', value: 0.2 },
          { label: 'b', value: 0.3 },
        ],
      },
    });
    const grow = wrapper
      .findAll('.c-stacked-bar__seg')
      .map((seg) => Number((seg.element as HTMLElement).style.flexGrow));

    expect(grow.reduce((sum, each) => sum + each, 0)).toBeCloseTo(100);
  });

  it('walks the parts with the arrow keys', async () => {
    const wrapper = mount(CStackedBar, {
      props: {
        data: [
          { label: 'a', value: 2 },
          { label: 'b', value: 1 },
        ],
      },
      attachTo: document.body,
    });
    const bar = wrapper.get('[role="application"]');

    await bar.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.find('.c-stacked-bar__readout').text()).toContain('a');
    await bar.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.find('.c-stacked-bar__readout').text()).toContain('b');
    wrapper.unmount();
  });
});

describe('CStackedBar loading', () => {
  const POOLS = [
    { label: 'a', value: 3 },
    { label: 'b', value: 1 },
  ];

  it('stands a skeleton bar and legend in for the first data', () => {
    const wrapper = mount(CStackedBar, {
      props: { title: 'Capacity by pool', data: [], loading: true },
    });
    const skeleton = wrapper.get('.c-stacked-bar > .c-skeleton');

    expect(skeleton.attributes('aria-busy')).toBe('true');
    expect(skeleton.get('.c-skeleton__sr').text()).toBe('Loading');
    expect(wrapper.text()).toContain('Capacity by pool');
    expect(wrapper.find('[role="application"]').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('Nothing to break down yet');
  });

  it('keeps its parts through a refresh, busy under the veil', async () => {
    vi.useFakeTimers();

    try {
      const wrapper = mount(CStackedBar, { props: { data: POOLS } });

      await wrapper.setProps({ loading: true });

      const content = wrapper.get('.c-loading__content');

      expect(wrapper.find('.c-skeleton').exists()).toBe(false);
      expect(content.find('[role="application"]').exists()).toBe(true);
      expect(content.findAll('.c-stacked-bar__key-item')).toHaveLength(2);
      expect(content.attributes('aria-busy')).toBe('true');

      vi.advanceTimersByTime(200);
      await nextTick();
      expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
      expect(content.attributes('inert')).toBeDefined();
      expect(wrapper.get('[role="status"]').text()).toBe('Loading');

      await wrapper.setProps({ loading: false });
      vi.advanceTimersByTime(300);
      await nextTick();
      expect(content.attributes('aria-busy')).toBeUndefined();
      expect(wrapper.find('.c-loading-veil').exists()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('drops the readout on a refresh, and keeps its voice outside the veil', async () => {
    const wrapper = mount(CStackedBar, {
      props: { data: POOLS },
      attachTo: document.body,
    });
    const bar = wrapper.get('[role="application"]');

    await bar.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.find('.c-stacked-bar__readout').exists()).toBe(true);
    expect(wrapper.get('.c-stacked-bar__spoken').text()).toContain('a');

    await wrapper.setProps({ loading: true });

    expect(wrapper.find('.c-stacked-bar__readout').exists()).toBe(false);
    expect(wrapper.get('.c-stacked-bar__spoken').text()).toBe('');
    expect(
      wrapper.get('.c-stacked-bar__spoken').element.closest('.c-loading'),
    ).toBeNull();
    wrapper.unmount();
  });

  it('takes its words from the locale', () => {
    const words = extendLocale(en, {
      stackedBar: { other: 'The rest', name: 'Share' },
    });
    const wrapper = mount(() =>
      h(CConfigProvider, { locale: words, target: 'self' }, () =>
        h(CStackedBar, {
          data: [
            { label: 'a', value: 58 },
            { label: 'b', value: 24 },
            { label: 'c', value: 12 },
            { label: 'd', value: 4 },
            { label: 'e', value: 2 },
          ],
        }),
      ),
    );

    expect(wrapper.get('[role="application"]').attributes('aria-label')).toBe(
      'Share: a 58%, 58; b 24%, 24; c 12%, 12; The rest 6%, 6. Use the arrow keys to read the values.',
    );
  });
});
