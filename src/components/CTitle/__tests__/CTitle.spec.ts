import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CTitle from '../CTitle.vue';

describe('CTitle', () => {
  it('is the heading of its level, h2 when left out', () => {
    expect(
      mount(CTitle, { slots: { default: 'Buckets' } }).element.tagName,
    ).toBe('H2');

    const top = mount(CTitle, {
      props: { level: 1 },
      slots: { default: 'Clusters' },
    });

    expect(top.element.tagName).toBe('H1');
    expect(top.classes()).toContain('c-title--1');
    expect(top.text()).toBe('Clusters');
    expect(mount(CTitle, { props: { level: 6 } }).element.tagName).toBe('H6');
  });

  it('takes the accent font, or the text font', () => {
    expect(mount(CTitle).classes()).toContain('c-title--accent');
    expect(mount(CTitle, { props: { font: 'sans' } }).classes()).toContain(
      'c-title--sans',
    );
  });

  it('takes any size in pixels over the level’s', () => {
    const hero = mount(CTitle, { props: { level: 1, size: 80 } });

    expect(hero.attributes('style')).toContain('font-size: 80px');
    expect(mount(CTitle).attributes('style')).toBeUndefined();
  });

  it('takes another tag than its level’s, keeping the level’s size', () => {
    const title = mount(CTitle, { props: { level: 5, tag: 'h2' } });

    expect(title.element.tagName).toBe('H2');
    expect(title.classes()).toContain('c-title--5');
  });
});
