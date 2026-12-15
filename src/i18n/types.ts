import type { en } from './en';

/**
 * A language for the kit: every word its components show or read out, a
 * section per component. A translation gives each one (`satisfies
 * Locale`); English is `en`.
 */
export type Locale = typeof en;

type Overrides<T> = {
  [K in keyof T]?: T[K] extends (...args: never[]) => unknown
    ? T[K]
    : T[K] extends object
      ? Overrides<T[K]>
      : T[K];
};

/** Some of a locale's words, as `extendLocale` takes them. */
export type LocaleOverrides = Overrides<Locale>;
