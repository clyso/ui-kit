import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CLedgerMention from '../CLedgerMention.vue';

describe('CLedgerMention', () => {
  it('is a link with an href, plain text without', () => {
    const link = mount(CLedgerMention, {
      props: { name: 'Camila Ortega', href: '#l-1' },
    });
    const plain = mount(CLedgerMention, { props: { name: 'Camila Ortega' } });

    expect(link.element.tagName).toBe('A');
    expect(link.attributes('href')).toBe('#l-1');
    expect(plain.element.tagName).toBe('SPAN');
  });

  it('draws the initials, hidden from readers', () => {
    const wrapper = mount(CLedgerMention, {
      props: { name: 'flux-cd', initials: 'FX', bot: true },
    });
    const avatar = wrapper.get('.c-ledger-mention__avatar');

    expect(avatar.text()).toBe('FX');
    expect(avatar.attributes('aria-hidden')).toBe('true');
    expect(wrapper.classes()).toContain('c-ledger-mention--bot');
    expect(wrapper.text()).toContain('flux-cd');
    expect(wrapper.get('.c-ledger-mention__sr').text()).toBe(', bot');
  });

  it('keeps the name when the slot is passed but empty', () => {
    const wrapper = mount(CLedgerMention, {
      props: { name: 'Camila Ortega' },
      slots: { default: '' },
    });

    expect(wrapper.get('.c-ledger-mention__name').text()).toBe('Camila Ortega');
  });

  it('takes its text from the slot', () => {
    const wrapper = mount(CLedgerMention, {
      props: { name: 'Camila Ortega' },
      slots: { default: 'C. Ortega' },
    });

    expect(wrapper.get('.c-ledger-mention__name').text()).toBe('C. Ortega');
  });
});
