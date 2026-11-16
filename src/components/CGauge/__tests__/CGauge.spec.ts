import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CGauge from '../CGauge.vue';

describe('CGauge', () => {
  it('is a meter with the share of the maximum', () => {
    const wrapper = mount(CGauge, {
      props: {
        label: 'Storage used',
        value: 847,
        max: 1322,
        sub: '847 / 1322 TiB',
      },
    });
    const meter = wrapper.get('[role="meter"]');

    expect(meter.attributes('aria-label')).toBe('Storage used');
    // The same number the text shows.
    expect(meter.attributes('aria-valuenow')).toBe('64');
    expect(meter.attributes('aria-valuetext')).toBe(
      '64%, 847 / 1322 TiB, limit 80%',
    );
    expect(wrapper.text()).toContain('64%');
    expect(meter.classes()).not.toContain('c-gauge--over');
  });

  it('turns red past the threshold', () => {
    const wrapper = mount(CGauge, { props: { label: 'Memory', value: 92 } });

    expect(wrapper.get('[role="meter"]').classes()).toContain('c-gauge--over');
  });

  it('shows no reading as no data, never 0%', () => {
    const wrapper = mount(CGauge, { props: { label: 'Network', value: null } });

    expect(wrapper.text()).toContain('—');
    expect(wrapper.text()).toContain('no data');
    expect(wrapper.find('.c-gauge__value').exists()).toBe(false);
    expect(wrapper.get('[role="img"]').attributes('aria-label')).toBe(
      'Network: no data',
    );
  });

  it('is focusable only with details to show', () => {
    expect(
      mount(CGauge, { props: { label: 'A', value: 1 } })
        .get('[role="meter"]')
        .attributes('tabindex'),
    ).toBeUndefined();
    expect(
      mount(CGauge, {
        props: {
          label: 'A',
          value: 1,
          details: [{ label: 'Used', value: '1' }],
        },
      })
        .get('[role="meter"]')
        .attributes('tabindex'),
    ).toBe('0');
  });

  it('prints the real share past the maximum, and never rounds onto the line', () => {
    const past = mount(CGauge, {
      props: { label: 'Quota', value: 151, max: 100 },
    });

    expect(past.text()).toContain('151%');
    expect(past.get('[role="meter"]').attributes('aria-valuenow')).toBe('151');
    expect(past.get('[role="meter"]').attributes('aria-valuemax')).toBe('151');
    // Float noise is not a reading past the line.
    expect(
      mount(CGauge, { props: { label: 'A', value: 0.56, max: 0.7 } }).text(),
    ).toContain('80%');
    expect(
      mount(CGauge, { props: { label: 'A', value: 80.4 } }).text(),
    ).toContain('80.4%');
    expect(
      mount(CGauge, { props: { label: 'A', value: 79.6 } }).text(),
    ).toContain('79.6%');
    expect(
      mount(CGauge, { props: { label: 'A', value: 99.7 } }).text(),
    ).toContain('99.7%');
  });
});

describe('CGauge, a third look', () => {
  it('says the same number in text and to a screen reader', () => {
    const near = mount(CGauge, { props: { value: 100.04, label: 'Disk' } });

    expect(near.get('[role="meter"]').attributes('aria-valuetext')).toBe(
      '100.04%, limit 80%',
    );
    expect(near.get('[role="meter"]').attributes('aria-valuenow')).toBe(
      '100.04',
    );
  });

  it('reads a threshold that is no number as 80, and one past 100 as set', () => {
    const nan = mount(CGauge, {
      props: { value: 90, threshold: Number.NaN, label: 'Disk' },
    });
    const high = mount(CGauge, {
      props: { value: 120, threshold: 150, label: 'Disk' },
    });

    expect(nan.get('figure').classes()).toContain('c-gauge--over');
    expect(high.get('figure').classes()).not.toContain('c-gauge--over');
  });

  it('caps a huge reading', () => {
    const huge = mount(CGauge, {
      props: { value: 123456, max: 10, label: 'Disk' },
    });

    expect(huge.text()).toContain('>999');
  });
});
