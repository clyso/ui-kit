import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import {
  STACK_ALIGNS,
  STACK_GAPS,
  STACK_JUSTIFIES,
  STACK_TAGS,
} from '../../../types/stack';
import CStack from '../CStack.vue';

describe('CStack', () => {
  it('is a column of blocks, the density’s gap apart, by default', () => {
    const stack = mount(CStack, {
      slots: {
        default: () => [h('section', 'Health'), h('section', 'Capacity')],
      },
    });

    expect(stack.element.tagName).toBe('DIV');
    expect(stack.classes()).toEqual(
      expect.arrayContaining([
        'c-stack',
        'c-stack--vertical',
        'c-stack--gap-stack',
        'c-stack--align-stretch',
        'c-stack--justify-start',
      ]),
    );
    expect(stack.classes()).not.toContain('c-stack--wrap');
    expect(stack.attributes('role')).toBeUndefined();
  });

  it('wraps no element around its blocks', () => {
    const stack = mount(CStack, {
      slots: {
        default: () => [h('section', 'Health'), h('section', 'Capacity')],
      },
    });

    expect(
      [...stack.element.children].map((child) => child.textContent),
    ).toEqual(['Health', 'Capacity']);
  });

  it.each(STACK_GAPS)('takes the gap %s', (gap) => {
    expect(mount(CStack, { props: { gap } }).classes()).toContain(
      `c-stack--gap-${gap}`,
    );
  });

  it.each(STACK_ALIGNS)('takes align %s', (align) => {
    expect(mount(CStack, { props: { align } }).classes()).toContain(
      `c-stack--align-${align}`,
    );
  });

  it.each(STACK_JUSTIFIES)('takes justify %s', (justify) => {
    expect(mount(CStack, { props: { justify } }).classes()).toContain(
      `c-stack--justify-${justify}`,
    );
  });

  it('lays the blocks side by side and wraps them', () => {
    const stack = mount(CStack, {
      props: { direction: 'horizontal', wrap: true },
    });

    expect(stack.classes()).toEqual(
      expect.arrayContaining(['c-stack--horizontal', 'c-stack--wrap']),
    );
    expect(stack.classes()).not.toContain('c-stack--vertical');
  });

  it.each(STACK_TAGS)('renders the tag %s', (tag) => {
    expect(mount(CStack, { props: { tag } }).element.tagName).toBe(
      tag.toUpperCase(),
    );
  });

  it('keeps a list a list for a screen reader', () => {
    for (const tag of ['ul', 'ol'] as const) {
      const list = mount(CStack, { props: { tag } });

      expect(list.attributes('role')).toBe('list');
      expect(list.classes()).toContain('c-stack--list');
    }

    const nav = mount(CStack, { props: { tag: 'nav' } });

    expect(nav.attributes('role')).toBeUndefined();
    expect(nav.classes()).not.toContain('c-stack--list');
  });

  it('passes attributes to its element', () => {
    const nav = mount(CStack, {
      props: { tag: 'nav' },
      attrs: { 'aria-label': 'Cluster sections', class: 'sections' },
    });

    expect(nav.attributes('aria-label')).toBe('Cluster sections');
    expect(nav.classes()).toEqual(
      expect.arrayContaining(['sections', 'c-stack']),
    );
  });
});
