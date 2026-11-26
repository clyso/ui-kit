import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CText from '../CText.vue';

describe('CText', () => {
  it('is a span of body text by default', () => {
    const text = mount(CText, { slots: { default: 'Kept for 30 days' } });

    expect(text.element.tagName).toBe('SPAN');
    expect(text.classes()).toEqual(
      expect.arrayContaining(['c-text--md', 'c-text--default']),
    );
    expect(text.text()).toBe('Kept for 30 days');
  });

  it('takes a size, a paragraph’s tag, the eyebrow and the mono font', () => {
    const text = mount(CText, {
      props: { size: 'sm', tag: 'p', eyebrow: true, mono: true },
    });

    expect(text.element.tagName).toBe('P');
    expect(text.classes()).toEqual(
      expect.arrayContaining(['c-text--sm', 'c-text--eyebrow', 'c-text--mono']),
    );
  });

  it('takes a tone and the bold weight', () => {
    const text = mount(CText, { props: { tone: 'muted', strong: true } });

    expect(text.classes()).toEqual(
      expect.arrayContaining(['c-text--muted', 'c-text--bold']),
    );
    expect(mount(CText, { props: { tone: 'strong' } }).classes()).toContain(
      'c-text--strong',
    );
  });
});
