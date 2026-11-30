import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import CButton from '../../CButton/CButton.vue';
import CResult from '../CResult.vue';

describe('CResult', () => {
  it('shows the title and the description, no icon for a neutral result', () => {
    const wrapper = mount(CResult, {
      props: { title: 'No tasks yet', description: 'Tasks show up here.' },
    });

    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['c-result--md', 'c-result--neutral']),
    );
    expect(wrapper.get('.c-result__title').text()).toBe('No tasks yet');
    expect(wrapper.get('.c-result__description').text()).toBe(
      'Tasks show up here.',
    );
    expect(wrapper.find('.c-result__icon').exists()).toBe(false);
  });

  it('takes the colour’s icon, or one given', () => {
    const error = mount(CResult, {
      props: { color: 'error', title: 'Failed' },
    });
    const given = mount(CResult, { props: { icon: 'filter', title: 'None' } });

    expect(error.find('.c-result__icon').exists()).toBe(true);
    expect(given.find('.c-result__icon').exists()).toBe(true);
  });

  it('shows the meta line and the actions', () => {
    const wrapper = mount(CResult, {
      props: { color: 'error', title: 'Failed', meta: 'req-7b4e' },
      slots: { actions: '<button>Retry</button>' },
    });

    expect(wrapper.get('.c-result__meta').text()).toBe('req-7b4e');
    expect(wrapper.get('.c-result__actions button').text()).toBe('Retry');
  });

  it('draws an illustration in place of the icon, at any size', () => {
    for (const size of ['sm', 'lg'] as const) {
      const wrapper = mount(CResult, {
        props: { size, illustration: 'empty', title: 'No clusters yet' },
      });

      expect(wrapper.findAll('img')).toHaveLength(2);
      expect(wrapper.find('.c-result__icon').exists()).toBe(false);
    }
  });

  it('loads its picture when shown, keeping the place meanwhile', async () => {
    const wrapper = mount(CResult, {
      props: { illustration: 'error', title: 'Could not load the buckets' },
    });
    const images = () =>
      wrapper.findAll('img').map((img) => img.attributes('src'));

    expect(images()).toHaveLength(2);
    // An address of the picture, or the picture itself once built.
    const PICTURE = /error-(light|dark)\.svg|^data:image\/svg/;

    await vi.waitFor(() =>
      expect(images().every((src) => PICTURE.test(src ?? ''))).toBe(true),
    );

    // Drawn again, the picture is there at once.
    const again = mount(CResult, {
      props: { illustration: 'error', title: 'Could not load the buckets' },
    });

    expect(again.find('img').attributes('src')).toMatch(PICTURE);
  });

  it('takes the description with markup', () => {
    const wrapper = mount(CResult, {
      props: { title: 'No buckets match' },
      slots: { default: 'Region is <b>Stockholm</b>.' },
    });

    expect(wrapper.get('.c-result__description b').text()).toBe('Stockholm');
  });

  it('takes the info colour, with its icon', () => {
    const wrapper = mount(CResult, {
      props: { color: 'info', title: 'Scrub scheduled' },
    });

    expect(wrapper.classes()).toContain('c-result--info');
    expect(wrapper.find('.c-result__icon').exists()).toBe(true);
  });

  it('takes the heading level the page needs', () => {
    const wrapper = mount(CResult, {
      props: { title: 'No buckets', level: 2 },
    });

    expect(wrapper.find('h2.c-result__title').text()).toBe('No buckets');
  });

  it('draws its illustration at every size, a small one at xs', () => {
    const wrapper = mount(CResult, {
      props: { title: 'No alerts', size: 'xs', illustration: 'empty' },
    });

    expect(wrapper.classes()).toContain('c-result--xs');
    expect(wrapper.findAll('.c-result__illustration')).toHaveLength(2);
  });

  it('keeps the description when the slot is passed empty', () => {
    const wrapper = mount(CResult, {
      props: { title: 'No tasks yet', description: 'Tasks show up here.' },
      slots: { default: '' },
    });

    expect(wrapper.get('.c-result__description').text()).toBe(
      'Tasks show up here.',
    );
  });

  it('gives its size to the buttons in its actions, unless they set one', () => {
    const wrapper = mount(CResult, {
      props: { title: 'No buckets', size: 'xs' },
      slots: {
        actions: () => [
          h(CButton, null, () => 'Add bucket'),
          h(CButton, { size: 'md' }, () => 'Import'),
        ],
      },
    });
    const [own, fixed] = wrapper.findAll('.c-button');

    expect(own.classes()).toContain('c-button--xs');
    expect(fixed.classes()).toContain('c-button--md');
  });
});
