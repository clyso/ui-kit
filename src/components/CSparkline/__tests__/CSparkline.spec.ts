import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import CStatCard from '../../CStatCard/CStatCard.vue';
import CSparkline from '../CSparkline.vue';

const lines = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('.c-sparkline__line').map((path) => path.attributes('d'));

describe('CSparkline', () => {
  it('draws the readings across the box, lowest at the bottom', () => {
    const wrapper = mount(CSparkline, { props: { data: [0, 5, 10] } });

    expect(lines(wrapper)).toEqual(['M0 100 L50 50 L100 0']);
    expect(wrapper.attributes('aria-hidden')).toBe('true');
  });

  it('breaks the line at a missing reading', () => {
    const wrapper = mount(CSparkline, {
      props: { data: [1, 2, null, 3, 4] },
    });

    expect(lines(wrapper)).toHaveLength(2);
  });

  it('keeps to a fixed scale', () => {
    const wrapper = mount(CSparkline, {
      props: { data: [6, 6], min: 0, max: 12 },
    });

    expect(lines(wrapper)).toEqual(['M0 50 L100 50']);
  });

  it('draws readings below `min` on the bottom, above `max` on the top', () => {
    expect(
      lines(mount(CSparkline, { props: { data: [1, 2, 3], min: 10 } })),
    ).toEqual(['M0 100 L50 100 L100 100']);
    expect(
      lines(mount(CSparkline, { props: { data: [5, 6, 7], max: 1 } })),
    ).toEqual(['M0 0 L50 0 L100 0']);
  });

  it('draws a level line for flat readings, and nothing for none', () => {
    expect(lines(mount(CSparkline, { props: { data: [3, 3, 3] } }))).toEqual([
      'M0 50 L50 50 L100 50',
    ]);
    expect(lines(mount(CSparkline, { props: { data: [] } }))).toEqual([]);
  });

  it('draws a long series', () => {
    const data = Array.from({ length: 200_000 }, (_, index) => index % 7);

    expect(
      lines(mount(CSparkline, { props: { data } }))[0]?.startsWith('M0 100'),
    ).toBe(true);
  });

  it('fills under the line only when asked', () => {
    const plain = mount(CSparkline, { props: { data: [1, 2] } });
    const filled = mount(CSparkline, { props: { data: [1, 2], area: true } });

    expect(plain.find('.c-sparkline__area').exists()).toBe(false);
    expect(filled.find('.c-sparkline__area').exists()).toBe(true);
  });

  it('takes a stat card’s colour, unless it has its own', () => {
    const card = mount(CStatCard, {
      props: { label: 'Lag', value: 2.4, color: 'error' },
      slots: {
        chart: () => [
          h(CSparkline, { data: [1, 2] }),
          h(CSparkline, { data: [1, 2], color: 'success' }),
        ],
      },
    });
    const sparks = card.findAll('.c-sparkline');

    expect(sparks[0]?.classes()).toContain('c-sparkline--error');
    expect(sparks[1]?.classes()).toContain('c-sparkline--success');
    expect(mount(CSparkline, { props: { data: [1, 2] } }).classes()).toContain(
      'c-sparkline--neutral',
    );
  });

  it('follows an info card, and takes info of its own', () => {
    const card = mount(CStatCard, {
      props: { label: 'Clients', value: 12, color: 'info' },
      slots: { chart: () => h(CSparkline, { data: [1, 2] }) },
    });

    expect(card.find('.c-sparkline').classes()).toContain('c-sparkline--info');
    expect(
      mount(CSparkline, { props: { data: [1, 2], color: 'info' } }).classes(),
    ).toContain('c-sparkline--info');
  });
});
