import {
  computed,
  hasInjectionContext,
  inject,
  shallowRef,
  type ComputedRef,
  type InjectionKey,
  type Ref,
} from 'vue';
import { en } from './en';
import type { Locale } from './types';

/** The locale a `CConfigProvider` gives the components inside it. */
export const LOCALE_INJECTION_KEY: InjectionKey<Ref<Locale | undefined>> =
  Symbol('clyso-locale');

// The page's, for what renders outside any provider: set by a root
// provider's `locale`, or by `setLocale`. Left unset, English.
const pageLocale = shallowRef<Locale | undefined>();

/**
 * Sets the page's locale, for an app with no `CConfigProvider` at its root.
 * `undefined` goes back to English.
 */
export function setLocale(locale: Locale | undefined): void {
  pageLocale.value = locale;
}

function given(): Ref<Locale | undefined> {
  return hasInjectionContext()
    ? inject(LOCALE_INJECTION_KEY, pageLocale)
    : pageLocale;
}

/**
 * The words in effect where the component stands: its provider's locale,
 * else the page's, else English.
 */
export function useLocale(): ComputedRef<Locale> {
  const locale = given();

  return computed(() => locale.value ?? en);
}

/**
 * The language tag dates and numbers are written in: the app's locale's
 * `code`, or `undefined` (the browser's language) while the app set none.
 */
export function useLocaleCode(): ComputedRef<string | undefined> {
  const locale = given();

  return computed(() => locale.value?.code);
}

/** For `CConfigProvider`, which owns the page's locale. */
export function usePageLocaleRef(): Ref<Locale | undefined> {
  return pageLocale;
}
