import { CLanguagePicker } from '../../src';
import LanguageInHeader from './live/LanguageInHeader.vue';
import languageInHeaderSource from './live/LanguageInHeader.vue?raw';
import type { ComponentDemo } from '../types';

export const cLanguagePickerDemo: ComponentDemo = {
  name: 'CLanguagePicker',
  summary:
    'The language picker is a button for the page header that lets the user choose the language of the app. The button shows a globe and the code of the current language ("EN"). A click opens a menu that lists each language by its code in a round badge and by its own name. List the language tags in `languages`, and bind `v-model` to the language your app shows. The picker only reports the choice: switching the app’s texts, and the kit’s locale, is up to your app.',
  component: CLanguagePicker,
  playgroundProps: {
    languages: ['en', 'de', 'fr', 'es', 'zh-Hans', 'ja'],
  },
  examples: [
    {
      title: 'In a header',
      description:
        'Put the picker at the end of the header, next to the other buttons. The menu lists each language by its own name (Deutsch, Français, 简体中文), and under it by its name in the current language. This way, someone who opened the app in a language they cannot read still finds their own.',
      items: [],
      live: { component: LanguageInHeader, source: languageInHeaderSource },
    },
    {
      title: 'Variants of one language',
      description:
        'When a tag adds a region or a script to the language code (`en-US`, `en-GB`), the button and the badges still show only the two letters, "EN". The names in the menu tell the variants apart: American English, British English.',
      items: [
        {
          props: {
            languages: ['en-US', 'en-GB', 'pt-BR', 'pt-PT'],
            modelValue: 'en-US',
          },
        },
      ],
    },
  ],
};
