/**
 * A language tag the browser takes, or `undefined` (the browser's own) for
 * one it does not ("en_US", a typo): a wrong tag reads in the browser's
 * language rather than breaking the component.
 */
export function usableLocale(locale: string | undefined): string | undefined {
  if (!locale) {
    return undefined;
  }

  try {
    return Intl.getCanonicalLocales(locale)[0];
  } catch {
    return undefined;
  }
}
