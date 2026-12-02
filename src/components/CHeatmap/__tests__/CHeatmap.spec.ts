import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import CHeatmap from '../CHeatmap.vue';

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
});
