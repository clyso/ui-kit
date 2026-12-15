import { computed, ref, watch } from 'vue';
import { en, type Locale } from '../../src';

// Every translation in `src/i18n/lang/`, by its code.
const translations = import.meta.glob<Record<string, Locale>>(
  '../../src/i18n/lang/*.ts',
  { eager: true },
);

/** The languages the playground switches between: the kit's translations. */
export const LOCALES: Record<string, Locale> = Object.fromEntries([
  ['en', en],
  ...Object.values(translations)
    .map((module) => Object.values(module)[0]!)
    .map((locale) => [locale.code, locale] as const),
]);

export const LANGUAGES = Object.keys(LOCALES);

const KEY = 'clyso-playground-language';

const stored =
  typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY);

/** The language the whole playground shows the kit's words in, remembered. */
export const language = ref(
  stored && stored in LOCALES ? stored : LANGUAGES[0]!,
);

watch(language, (value) => localStorage.setItem(KEY, value));

/** The locale of `language`, for the playground's `CConfigProvider`. */
export const locale = computed(() => LOCALES[language.value] ?? en);
