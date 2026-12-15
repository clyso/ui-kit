import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import CHeatmap from '../CHeatmap.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

enableAutoUnmount(afterEach);

const DATA = [
  [0, 10, 30],
  [null, 20, 60],
];

describe('CHeatmap', () => {
  it('steps the cells from quiet to busiest', () => {
    const wrapper = mount(CHeatmap, {
      props: {
        data: DATA,
        rowLabels: ['Mon', 'Tue'],
        columnLabels: ['00', '01', '02'],
      },
    });
    const cells = wrapper
      .findAll('.c-heatmap__grid .c-heatmap__cell')
      .map((cell) => cell.classes().find((name) => /--l\d/.test(name)));

    expect(cells).toEqual([
      'c-heatmap__cell--l0',
      'c-heatmap__cell--l1',
      'c-heatmap__cell--l2',
      'c-heatmap__cell--l0',
      // 20 of 60 is a third: still the first step.
      'c-heatmap__cell--l1',
      'c-heatmap__cell--l3',
    ]);
  });

  it('names the busiest cell and reads cells with the arrow keys', async () => {
    const wrapper = mount(CHeatmap, {
      props: {
        data: DATA,
        rowLabels: ['Mon', 'Tue'],
        columnLabels: ['00', '01', '02'],
      },
      attachTo: document.body,
    });
    const plot = wrapper.get('[role="application"]');

    expect(plot.attributes('aria-label')).toContain('Tue at 02, 60');

    await plot.trigger('keydown', { key: 'ArrowRight' });
    await plot.trigger('keydown', { key: 'ArrowRight' });
    await plot.trigger('keydown', { key: 'ArrowDown' });
    expect(wrapper.get('[role="tooltip"]').text()).toContain('Tue · 01');
    expect(wrapper.get('[role="tooltip"]').text()).toContain('20');
  });

  it('keeps its rows in place with fewer labels than columns', () => {
    const wrapper = mount(CHeatmap, {
      props: { data: [[1, 2, 3, 4]], columnLabels: ['a'] },
    });

    expect(wrapper.findAll('.c-heatmap__hour')).toHaveLength(4);
  });

  it('says no activity for all zeros, and stands in for no rows', () => {
    const zeros = mount(CHeatmap, { props: { data: [[0, 0]] } });

    expect(
      zeros.get('[role="application"]').attributes('aria-label'),
    ).toContain('no activity');
    expect(
      mount(CHeatmap, { props: { data: [], emptyText: 'Nothing yet' } }).text(),
    ).toContain('Nothing yet');
  });

  it('stands a skeleton grid in for the first rows, the key in place', () => {
    const wrapper = mount(CHeatmap, {
      props: { data: [], rowLabels: ['Mon', 'Tue', 'Wed'], loading: true },
    });
    const skeleton = wrapper.get('.c-heatmap > .c-skeleton');

    expect(skeleton.attributes('aria-busy')).toBe('true');
    expect(skeleton.get('.c-skeleton__sr').text()).toBe('Loading');
    // A row of the skeleton for each row named.
    expect(wrapper.findAll('.c-heatmap__waiting .c-heatmap__day')).toHaveLength(
      3,
    );
    expect(wrapper.find('[role="application"]').exists()).toBe(false);
    expect(wrapper.find('.c-heatmap__key').exists()).toBe(true);
    expect(wrapper.text()).not.toContain('No activity recorded');
  });

  it('keeps its rows through a refresh, busy under the veil', async () => {
    vi.useFakeTimers();

    try {
      const wrapper = mount(CHeatmap, {
        props: { data: DATA, rowLabels: ['Mon', 'Tue'] },
      });

      await wrapper.setProps({ loading: true });

      const content = wrapper.get('.c-loading__content');

      expect(wrapper.find('.c-skeleton').exists()).toBe(false);
      expect(content.find('[role="application"]').exists()).toBe(true);
      expect(content.attributes('aria-busy')).toBe('true');

      vi.advanceTimersByTime(200);
      await nextTick();
      expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
      expect(content.attributes('inert')).toBeDefined();
      expect(wrapper.get('[role="status"]').text()).toBe('Loading');
      expect(wrapper.findAll('.c-heatmap__day')).toHaveLength(2);

      await wrapper.setProps({ loading: false });
      vi.advanceTimersByTime(300);
      await nextTick();
      expect(content.attributes('aria-busy')).toBeUndefined();
      expect(wrapper.find('.c-loading-veil').exists()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('stands the skeleton in for rows with no readings, one row at least', () => {
    const rows = mount(CHeatmap, { props: { data: [[], []], loading: true } });

    expect(rows.find('.c-heatmap > .c-skeleton').exists()).toBe(true);
    expect(rows.find('.c-loading').exists()).toBe(false);
    expect(rows.findAll('.c-heatmap__waiting .c-heatmap__day')).toHaveLength(2);

    const unnamed = mount(CHeatmap, {
      props: { data: [], rowLabels: [], loading: true },
    });
    const grid = unnamed.get('.c-heatmap__waiting');

    expect(unnamed.findAll('.c-heatmap__waiting .c-heatmap__day')).toHaveLength(
      1,
    );
    expect(
      (grid.element as HTMLElement).style.getPropertyValue('--c-heat-rows'),
    ).toBe('1');
  });

  it('takes its words from the locale', () => {
    const words = extendLocale(en, {
      heatmap: { less: 'Quiet', more: 'Busy' },
    });
    const wrapper = mount(() =>
      h(CConfigProvider, { locale: words, target: 'self' }, () =>
        h(CHeatmap, { data: DATA }),
      ),
    );

    expect(wrapper.get('.c-heatmap__key').text()).toBe('QuietBusy');
  });
});
