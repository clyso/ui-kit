import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h, type VNode } from 'vue';
import CBooleanIndicator from '../CBooleanIndicator.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import type { LocaleOverrides } from '../../../i18n/types';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';

describe('CBooleanIndicator', () => {
  it('says yes, no or unknown in words, the icon hidden', () => {
    const at = (value: boolean | null) =>
      mount(CBooleanIndicator, { props: { value } });

    expect(at(true).text()).toBe('Yes');
    expect(at(true).classes()).toContain('c-boolean--yes');
    expect(at(false).text()).toBe('No');
    expect(at(false).classes()).toContain('c-boolean--no');
    expect(at(null).text()).toBe('Unknown');
    expect(at(null).classes()).toContain('c-boolean--unknown');

    for (const value of [true, false, null]) {
      expect(at(value).get('svg').attributes('aria-hidden')).toBe('true');
    }
  });

  it('reads a missing value as unknown', () => {
    const wrapper = mount(CBooleanIndicator, {
      props: { value: undefined as unknown as null },
    });

    expect(wrapper.text()).toBe('Unknown');
  });

  it('takes its words and its size', () => {
    const wrapper = mount(CBooleanIndicator, {
      props: { value: false, labels: { yes: 'On', no: 'Off' }, size: 'sm' },
    });

    expect(wrapper.text()).toBe('Off');
    expect(wrapper.classes()).toContain('c-boolean--sm');
  });
});

// Inside a provider whose locale changes the given words.
function inLocale(overrides: LocaleOverrides, render: () => VNode | VNode[]) {
  return mount(
    () =>
      h(
        CConfigProvider,
        { locale: extendLocale(en, overrides), target: 'self' },
        render,
      ),
    { attachTo: document.body },
  );
}

describe('CBooleanIndicator in a locale', () => {
  it('shows the locale’s words', () => {
    const wrapper = inLocale(
      { booleanIndicator: { yes: 'On', unknown: 'Not known' } },
      () => [
        h(CBooleanIndicator, { value: true }),
        h(CBooleanIndicator, { value: false }),
        h(CBooleanIndicator, { value: null }),
      ],
    );

    expect(wrapper.findAll('.c-boolean__label').map((l) => l.text())).toEqual([
      'On',
      'No',
      'Not known',
    ]);
  });
});
