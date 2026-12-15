import { mount, type VueWrapper } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import CSteps from '../CSteps.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

const STEPS = [
  { title: 'Connect' },
  { title: 'Scan', description: '1,847 buckets' },
  { title: 'Map' },
  { title: 'Review', disabled: true },
];

function steps(props: Record<string, unknown> = {}): VueWrapper {
  const wrapper: VueWrapper = mount(CSteps, {
    props: {
      items: STEPS,
      modelValue: 1,
      'onUpdate:modelValue': (modelValue: number) =>
        void wrapper.setProps({ modelValue }),
      ...props,
    },
  });

  return wrapper;
}

const items = (w: VueWrapper) => w.findAll('.c-steps__step');

describe('CSteps', () => {
  it('marks the steps done, current and upcoming', () => {
    const w = steps();

    expect(items(w).map((item) => item.classes()[1])).toEqual([
      'c-steps__step--done',
      'c-steps__step--current',
      'c-steps__step--upcoming',
      'c-steps__step--upcoming',
    ]);
    expect(items(w)[1]?.attributes('aria-current')).toBe('step');
    expect(items(w)[2]?.find('.c-steps__marker').text()).toBe('3');
    expect(items(w)[1]?.find('.c-steps__description').text()).toBe(
      '1,847 buckets',
    );
  });

  it('marks the current step failed', () => {
    const w = steps({ status: 'error' });

    expect(items(w)[1]?.classes()).toContain('c-steps__step--error');
    expect(items(w)[1]?.find('.c-steps__title').text()).toBe('Scan, failed');
  });

  it('tells a screen reader which steps are done', () => {
    expect(steps().find('.c-steps__title').text()).toBe('Connect, completed');
  });

  it('goes to a step only when clickable, never to a disabled one', async () => {
    const still = steps();

    expect(still.find('button').exists()).toBe(false);

    const w = steps({ clickable: true });

    await items(w)[0]?.find('button').trigger('click');
    expect((w.props() as { modelValue: number }).modelValue).toBe(0);
    expect(items(w)[3]?.find('button').attributes('disabled')).toBeDefined();
  });

  it('stands vertical when asked', () => {
    expect(steps({ vertical: true }).classes()).toContain('c-steps--vertical');
  });

  it('takes its words from a provided locale', () => {
    const wrapper = mount(CConfigProvider, {
      props: {
        target: 'self',
        locale: extendLocale(en, { steps: { done: 'finished' } }),
      },
      slots: { default: () => h(CSteps, { items: STEPS, modelValue: 1 }) },
    });

    expect(wrapper.find('.c-steps__title').text()).toBe('Connect, finished');
  });
});
