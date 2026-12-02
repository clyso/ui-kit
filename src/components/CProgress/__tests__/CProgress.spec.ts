import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CProgress from '../CProgress.vue';

describe('CProgress', () => {
  it('is a progress bar at its value, named by its label', () => {
    const wrapper = mount(CProgress, {
      props: { percentage: 48.4, label: 'Migrating' },
      slots: { info: '412 / 847 GiB' },
    });
    const bar = wrapper.find('[role="progressbar"]');

    expect(bar.attributes('aria-valuenow')).toBe('48');
    // The fill is exact; the number read out is whole.
    expect(bar.find('i').attributes('style')).toContain('width: 48.4%');
    expect(wrapper.find(`#${bar.attributes('aria-labelledby')}`).text()).toBe(
      'Migrating',
    );
    expect(wrapper.find('.c-progress__info').text()).toBe('412 / 847 GiB');
  });

  it('keeps the value between 0 and 100', () => {
    const over = mount(CProgress, { props: { percentage: 140 } });

    expect(over.find('[role="progressbar"]').attributes('aria-valuenow')).toBe(
      '100',
    );
  });

  it('puts its attributes on the bar, its class on the block', () => {
    const wrapper = mount(CProgress, {
      props: { percentage: Number.NaN },
      attrs: { class: 'edge', 'aria-label': 'Uploading' },
    });
    const bar = wrapper.find('[role="progressbar"]');

    expect(wrapper.classes()).toContain('edge');
    expect(bar.attributes('aria-label')).toBe('Uploading');
    expect(bar.attributes('aria-valuenow')).toBe('0');
  });

  it('has no value when the total is not known', () => {
    const wrapper = mount(CProgress);
    const bar = wrapper.find('[role="progressbar"]');

    expect(bar.attributes('aria-valuenow')).toBeUndefined();
    expect(bar.classes()).toContain('c-progress__track--indeterminate');
  });

  it('takes the outcome’s colour, its size and square ends', () => {
    const wrapper = mount(CProgress, {
      props: { percentage: 37, color: 'error', size: 'xs', flush: true },
    });

    expect(wrapper.find('[role="progressbar"]').classes()).toEqual(
      expect.arrayContaining([
        'c-progress__track--error',
        'c-progress__track--xs',
        'c-progress__track--flush',
      ]),
    );
  });

  it('is neutral by default', () => {
    expect(
      mount(CProgress, { props: { percentage: 10 } })
        .find('[role="progressbar"]')
        .classes(),
    ).toContain('c-progress__track--neutral');
  });

  it('shows the percentage over the bar, unless hidden, on an edge or with #info', () => {
    const shown = mount(CProgress, { props: { percentage: 47.6 } });

    expect(shown.get('.c-progress__info').text()).toBe('48%');
    expect(
      mount(CProgress, { props: { percentage: 48, showPercentage: false } })
        .find('.c-progress__info')
        .exists(),
    ).toBe(false);
    expect(
      mount(CProgress, { props: { percentage: 48, flush: true } })
        .find('.c-progress__head')
        .exists(),
    ).toBe(false);
    expect(
      mount(CProgress, {
        props: { percentage: 48 },
        slots: { info: '412 / 847 GiB' },
      })
        .get('.c-progress__info')
        .text(),
    ).toBe('412 / 847 GiB');
    expect(mount(CProgress).find('.c-progress__info').exists()).toBe(false);
  });

  it('shows and says the outcome, not by colour alone', () => {
    const failed = mount(CProgress, {
      props: { label: 'Backup', percentage: 48, color: 'error' },
    });

    expect(failed.find('.c-progress__outcome').exists()).toBe(true);
    expect(
      failed.get('[role="progressbar"]').attributes('aria-valuetext'),
    ).toBe('48%, Failed');

    const own = mount(CProgress, {
      props: {
        percentage: 100,
        color: 'success',
        colorLabels: { success: 'Complete' },
      },
    });

    expect(own.get('[role="progressbar"]').attributes('aria-valuetext')).toBe(
      '100%, Complete',
    );
    expect(
      mount(CProgress, { props: { percentage: 30 } })
        .get('[role="progressbar"]')
        .attributes('aria-valuetext'),
    ).toBeUndefined();
  });
});
