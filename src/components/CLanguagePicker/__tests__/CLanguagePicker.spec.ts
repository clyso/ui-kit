import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import CLanguagePicker from '../CLanguagePicker.vue';
import { languageName, languageShort } from '../names';

let wrapper: VueWrapper | undefined;

afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
});

async function open(): Promise<void> {
  document.querySelector<HTMLElement>('.c-language-picker')!.click();
  await flushPromises();
  await nextTick();
}

const items = () => [
  ...document.querySelectorAll<HTMLElement>('[role="menuitemradio"]'),
];

describe('CLanguagePicker', () => {
  it('shows the code of the language that is on, and names it', () => {
    wrapper = mount(CLanguagePicker, {
      props: { languages: ['en', 'de'], modelValue: 'de' },
      attachTo: document.body,
    });

    const button = wrapper.find('.c-language-picker');

    expect(button.element.tagName).toBe('BUTTON');
    expect(button.text()).toBe('DE');
    expect(button.attributes('aria-label')).toBe('Language: Deutsch (DE)');
  });

  it('lists each language by its own name, and by the current one’s under it', async () => {
    wrapper = mount(CLanguagePicker, {
      props: { languages: ['en', 'de', 'ja'], modelValue: 'en' },
      attachTo: document.body,
    });
    await open();

    const rows = items();

    expect(
      rows.map((row) =>
        row.querySelector('.c-avatar__letters')?.textContent?.trim(),
      ),
    ).toEqual(['EN', 'DE', 'JA']);
    expect(rows[1]!.textContent).toContain('Deutsch');
    expect(rows[1]!.textContent).toContain('German');
    expect(rows[2]!.textContent).toContain('日本語');
    // The language that is on has one name: no second line.
    expect(rows[0]!.textContent?.match(/English/g)).toHaveLength(1);
    expect(rows[0]!.getAttribute('aria-checked')).toBe('true');
  });

  it('emits the language picked', async () => {
    wrapper = mount(CLanguagePicker, {
      props: { languages: ['en', 'de'], modelValue: 'en' },
      attachTo: document.body,
    });
    await open();
    items()[1]!.click();
    await nextTick();

    expect(wrapper.emitted('update:modelValue')).toEqual([['de']]);
  });

  it('left unbound, starts on the first and keeps the pick itself', async () => {
    wrapper = mount(CLanguagePicker, {
      props: { languages: ['en', 'fr'] },
      attachTo: document.body,
    });

    expect(wrapper.find('.c-language-picker').text()).toBe('EN');

    await open();
    items()[1]!.click();
    await flushPromises();

    expect(wrapper.find('.c-language-picker').text()).toBe('FR');
  });

  it('passes attributes to its button', () => {
    wrapper = mount(CLanguagePicker, {
      props: { languages: ['en'] },
      attrs: { 'data-test': 'lang' },
      attachTo: document.body,
    });

    const button = wrapper.find('.c-language-picker');

    expect(button.attributes('data-test')).toBe('lang');
  });
});

describe('language names', () => {
  it('writes a name in a language, capitalised', () => {
    expect(languageName('fr', 'fr')).toBe('Français');
    expect(languageName('de', 'en')).toBe('German');
    expect(languageName('pt-BR', 'pt-BR')).toBe('Português (Brasil)');
  });

  it('falls back to the tag', () => {
    expect(languageName('', 'en')).toBe('');
    expect(languageName('not a tag!', 'en')).toBe('not a tag!');
  });

  it('keeps two letters for an avatar', () => {
    expect(languageShort('en')).toBe('EN');
    expect(languageShort('zh-Hans')).toBe('ZH');
    expect(languageShort('pt_BR')).toBe('PT');
  });
});
