import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h, type VNode } from 'vue';
import CAvatarGroup from '../CAvatarGroup.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import type { LocaleOverrides } from '../../../i18n/types';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';

const PEOPLE = ['Anna Schmidt', 'Ben Carter', 'Chloé Martin', 'David Kim'].map(
  (name) => ({ name }),
);

const letters = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('.c-avatar__letters').map((one) => one.text());

describe('CAvatarGroup', () => {
  it('is a named group of every avatar without max', () => {
    const wrapper = mount(CAvatarGroup, {
      props: { items: PEOPLE, ariaLabel: 'Reviewers' },
    });

    expect(wrapper.attributes('role')).toBe('group');
    expect(wrapper.attributes('aria-label')).toBe('Reviewers');
    expect(letters(wrapper)).toEqual(['AS', 'BC', 'CM', 'DK']);
  });

  it('folds the rest past max into one +N that names them', () => {
    const wrapper = mount(CAvatarGroup, { props: { items: PEOPLE, max: 3 } });

    expect(letters(wrapper)).toEqual(['AS', 'BC', '+2']);
    expect(wrapper.get('.c-avatar-group__more').attributes('aria-label')).toBe(
      '2 more: Chloé Martin, David Kim',
    );
  });

  it('never folds just one: max equal to the count shows them all', () => {
    const wrapper = mount(CAvatarGroup, { props: { items: PEOPLE, max: 4 } });

    expect(letters(wrapper)).toEqual(['AS', 'BC', 'CM', 'DK']);
    expect(wrapper.find('.c-avatar-group__more').exists()).toBe(false);
  });

  it('keeps an item’s own shape', () => {
    const wrapper = mount(CAvatarGroup, {
      props: { items: [{ name: 'flux-cd', shape: 'square' as const }] },
    });

    expect(wrapper.find('.c-avatar--square').exists()).toBe(true);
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

describe('CAvatarGroup in a locale', () => {
  it('names the +N with the locale’s words', () => {
    const wrapper = inLocale(
      {
        avatarGroup: {
          more: (count, names) => `${count} others (${names.join(' and ')})`,
        },
      },
      () => h(CAvatarGroup, { items: PEOPLE, max: 3 }),
    );

    expect(wrapper.get('.c-avatar-group__more').attributes('aria-label')).toBe(
      '2 others (Chloé Martin and David Kim)',
    );
  });
});
