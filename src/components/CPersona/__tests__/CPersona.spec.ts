import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h, type VNode } from 'vue';
import CPersona from '../CPersona.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import type { LocaleOverrides } from '../../../i18n/types';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';

describe('CPersona', () => {
  it('is a link with an href, plain text without', () => {
    const link = mount(CPersona, {
      props: { name: 'Camila Ortega', href: '#l-1' },
    });
    const plain = mount(CPersona, { props: { name: 'Camila Ortega' } });

    expect(link.element.tagName).toBe('A');
    expect(link.attributes('href')).toBe('#l-1');
    expect(plain.element.tagName).toBe('SPAN');
  });

  it('draws the initials, hidden from readers', () => {
    const wrapper = mount(CPersona, {
      props: { name: 'flux-cd', initials: 'FX', bot: true },
    });
    const avatar = wrapper.get('.c-persona__avatar');

    expect(avatar.text()).toBe('FX');
    expect(avatar.attributes('aria-hidden')).toBe('true');
    expect(wrapper.classes()).toContain('c-persona--bot');
    expect(wrapper.text()).toContain('flux-cd');
    expect(wrapper.get('.c-persona__sr').text()).toBe(', bot');
  });

  it('keeps the name when the slot is passed but empty', () => {
    const wrapper = mount(CPersona, {
      props: { name: 'Camila Ortega' },
      slots: { default: '' },
    });

    expect(wrapper.get('.c-persona__name').text()).toBe('Camila Ortega');
  });

  it('takes its text from the slot', () => {
    const wrapper = mount(CPersona, {
      props: { name: 'Camila Ortega' },
      slots: { default: 'C. Ortega' },
    });

    expect(wrapper.get('.c-persona__name').text()).toBe('C. Ortega');
  });

  it('passes its picture to the avatar', () => {
    const wrapper = mount(CPersona, {
      props: { name: 'Camila Ortega', src: '/camila.png' },
    });

    expect(wrapper.get('.c-persona__avatar img').attributes('src')).toBe(
      '/camila.png',
    );
  });
});

// Inside a provider whose locale changes the given words.
function inLocale(overrides: LocaleOverrides, render: () => VNode | VNode[]) {
  return mount(
    () =>
      h(
        CConfigProvider,
        { locale: extendLocale(en, overrides), target: 'self' },
        render,
      ),
    { attachTo: document.body },
  );
}

describe('CPersona in a locale', () => {
  it('reads the locale’s word after a bot’s name', () => {
    const wrapper = inLocale({ persona: { bot: 'automation' } }, () =>
      h(CPersona, { name: 'flux-cd', bot: true }),
    );

    expect(wrapper.get('.c-persona__sr').text()).toBe(', automation');
  });
});
