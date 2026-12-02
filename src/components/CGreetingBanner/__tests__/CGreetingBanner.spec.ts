import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CGreetingBanner from '../CGreetingBanner.vue';

describe('CGreetingBanner', () => {
  it('shows the title as a heading of the given level', () => {
    const wrapper = mount(CGreetingBanner, {
      props: { title: 'Good morning, Anna', level: 1 },
    });

    expect(wrapper.get('h1').text()).toBe('Good morning, Anna');
  });

  it('defaults to a second-level heading', () => {
    const wrapper = mount(CGreetingBanner, { props: { title: 'Hi' } });

    expect(wrapper.find('h2').exists()).toBe(true);
  });

  it('shows the eyebrow and the subtitle', () => {
    const wrapper = mount(CGreetingBanner, {
      props: { title: 'Hi', eyebrow: 'Thursday', description: 'All healthy.' },
    });

    expect(wrapper.text()).toContain('Thursday');
    expect(wrapper.text()).toContain('All healthy.');
  });

  it('puts the default slot in place of the subtitle', () => {
    const wrapper = mount(CGreetingBanner, {
      props: { title: 'Hi', description: 'plain' },
      slots: { default: '<b>14</b> clusters' },
    });

    expect(wrapper.find('b').text()).toBe('14');
    expect(wrapper.text()).not.toContain('plain');
  });

  it('keeps the subtitle when the slot is passed but empty', () => {
    const wrapper = mount(CGreetingBanner, {
      props: { title: 'Hi', description: 'All healthy.' },
      slots: { default: ' ' },
    });

    expect(wrapper.get('.c-greeting__sub').text()).toBe('All healthy.');
  });

  it('draws the art of its colour, hidden from readers', () => {
    const art = (color: 'blue' | 'green') =>
      mount(CGreetingBanner, { props: { title: 'Hi', color } })
        .findAll('img')
        .map((image) => {
          expect(image.attributes('alt')).toBe('');

          return image.attributes('src');
        });
    const blue = art('blue');

    expect(blue.length).toBe(2);
    expect(blue[0]).not.toBe(blue[1]);
    expect(art('green')).not.toEqual(blue);
  });

  it('renders the actions slot', () => {
    const wrapper = mount(CGreetingBanner, {
      props: { title: 'Hi' },
      slots: { actions: '<button>Open</button>' },
    });

    expect(wrapper.get('button').text()).toBe('Open');
  });
});
