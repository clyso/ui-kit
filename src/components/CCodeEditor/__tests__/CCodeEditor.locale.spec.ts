import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { h } from 'vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import CCodeEditor from '../CCodeEditor.vue';

const words = extendLocale(en, {
  codeEditor: { keysHint: 'Press Esc and Tab to move on.' },
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('CCodeEditor in a locale', () => {
  it('reads out the way out in the locale’s words', () => {
    const wrapper = mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(CCodeEditor, { modelValue: 'a: 1', ariaLabel: 'Config' }),
        ),
      { attachTo: document.body },
    );
    const ids = wrapper.get('textarea').attributes('aria-describedby') ?? '';
    const said = ids
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent)
      .join(' ');

    expect(said).toContain('Press Esc and Tab to move on.');
  });
});
