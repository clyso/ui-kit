import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';
import CGreetingBanner from '../CGreetingBanner.vue';

describe('CGreetingBanner', () => {
  it('shows the title as a heading of the given level', () => {
    const wrapper = mount(CGreetingBanner, {
      props: { title: 'Good morning, Anna', level: 2 },
    });

    expect(wrapper.get('h2').text()).toBe('Good morning, Anna');
  });

  it("is the page's h1 by default: it opens a dashboard in place of the page header", () => {
    const wrapper = mount(CGreetingBanner, { props: { title: 'Hi' } });

    expect(wrapper.get('h1').text()).toBe('Hi');
    expect(wrapper.find('h2').exists()).toBe(false);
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

    // The ground and the waves, each in a light and a dark drawing.
    expect(blue.length).toBe(4);
    expect(new Set(blue).size).toBe(4);
    expect(art('green')).not.toEqual(blue);
  });

  it('draws the waves in the page with `animated`, each band cut between its curve and the one in front', () => {
    const wrapper = mount(CGreetingBanner, {
      props: { title: 'Hi', color: 'blue', animated: true },
    });
    const drawings = wrapper.findAll('svg.wave-art__img');

    // The waves' pictures give way to the drawings, light and dark; the
    // ground stays a picture.
    expect(wrapper.findAll('img')).toHaveLength(2);
    expect(drawings).toHaveLength(2);

    for (const drawing of drawings) {
      const masks = drawing.findAll('mask');

      expect(masks).toHaveLength(4);
      // The band in the corner is its shape alone; each one behind it has
      // the shape in front cut out, moving with that band.
      expect(masks[0].findAll('path')).toHaveLength(1);

      for (const [index, mask] of masks.slice(1).entries()) {
        const [shape, under] = mask.findAll('path');

        expect(shape.classes()).toContain(`wave-art__shape--${index + 2}`);
        expect(under.attributes('fill')).toBe('black');
        expect(under.classes()).toContain(`wave-art__shape--${index + 1}`);
      }

      // Every band's fill and mask are defined in its own drawing.
      for (const band of drawing.findAll('path[mask]')) {
        const mask = /url\(#(.+)\)/.exec(band.attributes('mask') ?? '')?.[1];
        const fill = /url\(#(.+)\)/.exec(band.attributes('fill') ?? '')?.[1];

        expect(drawing.find(`mask[id="${mask}"]`).exists()).toBe(true);
        expect(drawing.find(`linearGradient[id="${fill}"]`).exists()).toBe(
          true,
        );
      }
    }
  });

  it('gives two animated banners ids of their own', () => {
    const wrapper = mount(
      defineComponent(() => () => [
        h(CGreetingBanner, { title: 'A', color: 'blue', animated: true }),
        h(CGreetingBanner, { title: 'B', color: 'green', animated: true }),
      ]),
    );
    const ids = wrapper.findAll('[id]').map((node) => node.attributes('id'));

    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('renders the actions slot', () => {
    const wrapper = mount(CGreetingBanner, {
      props: { title: 'Hi' },
      slots: { actions: '<button>Open</button>' },
    });

    expect(wrapper.get('button').text()).toBe('Open');
  });
});
