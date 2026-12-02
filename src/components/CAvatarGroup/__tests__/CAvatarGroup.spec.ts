import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CAvatarGroup from '../CAvatarGroup.vue';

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
