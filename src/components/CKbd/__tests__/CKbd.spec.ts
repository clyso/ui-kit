import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import { parseShortcut } from '../../../helpers/keys';
import CKbd from '../CKbd.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

function glyphs(wrapper: ReturnType<typeof mount>): string[] {
  return wrapper.findAll('.c-kbd__key').map((key) => key.text());
}

describe('CKbd', () => {
  it('draws mod as ⌘ on a Mac and Ctrl elsewhere', () => {
    expect(
      glyphs(mount(CKbd, { props: { keys: 'mod+k', platform: 'mac' } })),
    ).toEqual(['⌘', 'K']);
    expect(
      glyphs(mount(CKbd, { props: { keys: 'mod+k', platform: 'other' } })),
    ).toEqual(['Ctrl', 'K']);
  });

  it('puts a Mac’s modifiers in Apple’s order', () => {
    expect(
      glyphs(
        mount(CKbd, { props: { keys: 'mod+shift+alt+p', platform: 'mac' } }),
      ),
    ).toEqual(['⌥', '⇧', '⌘', 'P']);
  });

  it('reads the key names, not the glyphs', () => {
    const wrapper = mount(CKbd, {
      props: { keys: 'mod+enter', platform: 'mac' },
    });

    expect(wrapper.find('.c-kbd__keys').attributes('aria-hidden')).toBe('true');
    expect(wrapper.find('.c-kbd__spoken').text()).toBe('Command Enter');
  });

  it('draws steps one after the other', () => {
    const wrapper = mount(CKbd, { props: { keys: 'g d', platform: 'other' } });

    expect(glyphs(wrapper)).toEqual(['G', 'D']);
    expect(wrapper.find('.c-kbd__then').text()).toBe('then');
    expect(wrapper.find('.c-kbd__spoken').text()).toBe('G, then D');
  });

  it('takes a text of its own, and a spoken label', () => {
    const wrapper = mount(CKbd, {
      props: { ariaLabel: 'Up or down' },
      slots: { default: '↑ ↓' },
    });

    expect(glyphs(wrapper)).toEqual(['↑ ↓']);
    expect(wrapper.find('.c-kbd__key').attributes('aria-hidden')).toBe('true');
    expect(wrapper.find('.c-kbd__spoken').text()).toBe('Up or down');
  });

  it('knows the aliases and the plus key', () => {
    expect(
      parseShortcut('cmd+plus', 'mac')[0]!.map((key) => key.glyph),
    ).toEqual(['⌘', '+']);
    expect(
      parseShortcut('ctrl+backspace', 'other')[0]!.map((key) => key.name),
    ).toEqual(['Control', 'Backspace']);
    expect(parseShortcut('F5', 'other')[0]![0]!.glyph).toBe('F5');
  });

  it('survives odd input', () => {
    const names = (keys: string, platform: 'mac' | 'other' = 'other') =>
      parseShortcut(keys, platform).map((step) => step.map((key) => key.glyph));

    expect(names('constructor')).toEqual([['constructor']]);
    expect(names('mod + k')).toEqual([['Ctrl', 'K']]);
    expect(names('+')).toEqual([['+']]);
    expect(names('mod++')).toEqual([['Ctrl', '+']]);
    expect(names('mod+ctrl+k')).toEqual([['Ctrl', 'K']]);
    expect(names('  ')).toEqual([]);
    expect(names('§')).toEqual([['§']]);
  });

  it('names punctuation keys', () => {
    expect(parseShortcut('mod+/', 'mac')[0]!.map((key) => key.name)).toEqual([
      'Command',
      'Slash',
    ]);
    expect(parseShortcut(',', 'other')[0]![0]!.name).toBe('Comma');
  });

  it('takes its words from a provided locale', () => {
    const locale = extendLocale(en, {
      kbd: {
        sequence: 'and next',
        caps: { ctrl: 'Control key' },
        names: { control: 'The control key' },
      },
    });
    const wrapper = mount(CConfigProvider, {
      props: { target: 'self', locale },
      slots: {
        default: () => h(CKbd, { keys: 'ctrl+k g', platform: 'other' }),
      },
    });

    expect(glyphs(wrapper)).toEqual(['Control key', 'K', 'G']);
    expect(wrapper.find('.c-kbd__then').text()).toBe('and next');
    expect(wrapper.find('.c-kbd__spoken').text()).toBe(
      'The control key K, and next G',
    );
  });
});
