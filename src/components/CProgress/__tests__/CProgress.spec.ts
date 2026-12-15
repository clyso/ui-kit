import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import CProgress from '../CProgress.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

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

  it('is named by the app’s aria-labelledby over its own label', () => {
    const wrapper = mount(CProgress, {
      props: { percentage: 30, label: 'Migrating' },
      attrs: { 'aria-labelledby': 'migration-heading' },
    });

    expect(
      wrapper.find('[role="progressbar"]').attributes('aria-labelledby'),
    ).toBe('migration-heading');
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

  it('cuts the bar into steps, and is heard by the step', () => {
    const wrapper = mount(CProgress, {
      props: { steps: 5, percentage: 60, label: 'Adding ceph-prod-2' },
    });
    const bar = wrapper.get('[role="progressbar"]');
    const segments = bar.findAll('i');

    expect(segments).toHaveLength(5);
    expect(
      segments.map((segment) =>
        segment.classes().includes('c-progress__step--filled'),
      ),
    ).toEqual([true, true, true, false, false]);
    expect(bar.attributes('aria-valuemin')).toBe('0');
    expect(bar.attributes('aria-valuemax')).toBe('5');
    expect(bar.attributes('aria-valuenow')).toBe('3');
    expect(bar.attributes('aria-valuetext')).toBe('Step 3 of 5');
  });

  it('fills the nearest whole step, and adds the outcome to the step', () => {
    const wrapper = mount(CProgress, {
      props: {
        steps: 6,
        percentage: (4 / 6) * 100,
        color: 'error',
        stepLabel: (step: number, steps: number) => `Stage ${step} of ${steps}`,
      },
    });
    const bar = wrapper.get('[role="progressbar"]');

    expect(bar.findAll('.c-progress__step--filled')).toHaveLength(4);
    expect(bar.attributes('aria-valuetext')).toBe('Stage 4 of 6, Failed');
  });

  it('stays one bar without a percentage, or with no steps to cut', async () => {
    const wrapper = mount(CProgress, { props: { steps: 4 } });
    const bar = wrapper.get('[role="progressbar"]');

    expect(bar.classes()).toContain('c-progress__track--indeterminate');
    expect(bar.classes()).not.toContain('c-progress__track--steps');
    expect(bar.findAll('i')).toHaveLength(1);
    expect(bar.attributes('aria-valuemax')).toBe('100');

    await wrapper.setProps({ percentage: 40, steps: 0 });

    expect(bar.findAll('i')).toHaveLength(1);
    expect(bar.attributes('aria-valuenow')).toBe('40');
    expect(bar.attributes('aria-valuetext')).toBeUndefined();
  });
});

describe('CProgress locale', () => {
  it('reads its step and outcome in the provided locale’s words', () => {
    const words = extendLocale(en, {
      progress: {
        step: (step: string, steps: string) => `Stage ${step} out of ${steps}`,
        success: 'Finished',
      },
    });
    const wrapper = mount(() =>
      h(CConfigProvider, { locale: words }, () =>
        h(CProgress, { percentage: 60, steps: 5, color: 'success' }),
      ),
    );

    expect(
      wrapper.get('[role="progressbar"]').attributes('aria-valuetext'),
    ).toBe('Stage 3 out of 5, Finished');
    wrapper.unmount();
  });
});
