import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CRadio from '../CRadio.vue';

describe('CRadio', () => {
  it('puts a class and a style on the label, the rest on the input', () => {
    const wrapper = mount(CRadio, {
      props: { value: 'async' },
      attrs: {
        class: 'wide',
        style: 'margin: 4px',
        'aria-label': 'Async',
        'data-testid': 'mode-async',
      },
    });
    const input = wrapper.find('input');

    expect(wrapper.classes()).toContain('wide');
    expect(wrapper.attributes('style')).toContain('margin');
    expect(input.classes()).not.toContain('wide');
    expect(input.attributes('style')).toBeUndefined();
    expect(input.attributes('aria-label')).toBe('Async');
    expect(input.attributes('data-testid')).toBe('mode-async');
  });
});
