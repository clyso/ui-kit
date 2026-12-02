import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CBarChart from '../CBarChart.vue';

const ITEMS = [
  { label: 'logs', value: 128 },
  { label: 'photos', value: 847, href: '/b/photos' },
  { label: 'backups', value: 412 },
];

describe('CBarChart', () => {
  it('ranks the rows largest first, each read as name and value', () => {
    const wrapper = mount(CBarChart, { props: { data: ITEMS, title: 'TiB' } });
    const rows = wrapper.findAll('li');

    expect(rows.map((row) => row.get('.c-bar-chart__label').text())).toEqual([
      'photos',
      'backups',
      'logs',
    ]);
    expect(rows[0].text()).toContain('847');
    expect(rows[0].get('a').attributes('href')).toBe('/b/photos');
    expect(
      (rows[0].get('.c-bar-chart__bar').element as HTMLElement).style.width,
    ).toBe('100%');
  });

  it('measures against a limit, cuts to the top rows, keeps the order asked', () => {
    const wrapper = mount(CBarChart, {
      props: { data: ITEMS, max: 1000, limit: 2, sort: false },
    });
    const rows = wrapper.findAll('li');

    expect(rows).toHaveLength(2);
    expect(rows[0].text()).toContain('logs');
    expect(
      (rows[1].get('.c-bar-chart__bar').element as HTMLElement).style.width,
    ).toBe('84.7%');
  });

  it('calls one row out', () => {
    const wrapper = mount(CBarChart, {
      props: { data: ITEMS, focus: 'backups' },
    });

    expect(wrapper.find('.c-bar-chart__rows--focus').exists()).toBe(true);
    expect(wrapper.get('.c-bar-chart__item--focus').text()).toContain(
      'backups',
    );
  });

  it('finds the row to call out by key or label, and mutes nothing without it', () => {
    const items = ITEMS.map((item, i) => ({ ...item, key: i + 1 }));
    const byLabel = mount(CBarChart, {
      props: { data: items, focus: 'backups' },
    });
    const byKey = mount(CBarChart, { props: { data: items, focus: '2' } });
    const missing = mount(CBarChart, { props: { data: items, focus: 'nope' } });

    expect(byLabel.get('.c-bar-chart__item--focus').text()).toContain(
      'backups',
    );
    expect(byKey.get('.c-bar-chart__item--focus').text()).toContain('photos');
    expect(missing.find('.c-bar-chart__rows--focus').exists()).toBe(false);
    expect(
      mount(CBarChart, { props: { data: ITEMS, focus: '' } })
        .find('.c-bar-chart__rows--focus')
        .exists(),
    ).toBe(false);
  });
});

describe('CBarChart, a third look', () => {
  it('calls out one row: a key before a label', () => {
    const wrapper = mount(CBarChart, {
      props: {
        data: [
          { key: 1, label: 'a', value: 2 },
          { label: '1', value: 1 },
        ],
        focus: 1,
      },
    });

    expect(wrapper.findAll('.c-bar-chart__item--focus')).toHaveLength(1);
  });
});
