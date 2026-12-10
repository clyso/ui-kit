import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import CSpace from '../CSpace.vue';

describe('CSpace', () => {
  it('is a row that wraps, its items 8 px apart on their middles', () => {
    const row = mount(CSpace, {
      slots: { default: () => [h('button', 'Add'), h('button', 'Import')] },
    });

    expect(row.element.tagName).toBe('DIV');
    expect(row.classes()).toEqual(
      expect.arrayContaining([
        'c-stack',
        'c-stack--horizontal',
        'c-stack--gap-2',
        'c-stack--align-center',
        'c-stack--justify-start',
        'c-stack--wrap',
      ]),
    );
    expect([...row.element.children].map((child) => child.textContent)).toEqual(
      ['Add', 'Import'],
    );
  });

  it('takes a gap, align, justify and one line', () => {
    const row = mount(CSpace, {
      props: { gap: '1', align: 'end', justify: 'space-between', wrap: false },
    });

    expect(row.classes()).toEqual(
      expect.arrayContaining([
        'c-stack--gap-1',
        'c-stack--align-end',
        'c-stack--justify-space-between',
      ]),
    );
    expect(row.classes()).not.toContain('c-stack--wrap');
  });

  it('renders a list item, and a list that a screen reader reads as one', () => {
    expect(mount(CSpace, { props: { tag: 'li' } }).element.tagName).toBe('LI');

    const list = mount(CSpace, { props: { tag: 'ul' } });

    expect(list.element.tagName).toBe('UL');
    expect(list.attributes('role')).toBe('list');
  });

  it('passes attributes to its element', () => {
    const nav = mount(CSpace, {
      props: { tag: 'nav' },
      attrs: { 'aria-label': 'Help', class: 'footer-links' },
    });

    expect(nav.element.tagName).toBe('NAV');
    expect(nav.attributes('aria-label')).toBe('Help');
    expect(nav.classes()).toContain('footer-links');
  });
});
