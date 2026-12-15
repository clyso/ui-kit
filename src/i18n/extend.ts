import type { Locale, LocaleOverrides } from './types';

const isSection = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/**
 * A locale with some of its words changed: the app's own name for a thing
 * ("Pool" where the kit says "Bucket"), a tone of its own.
 *
 * ```ts
 * const mine = extendLocale(de, { common: { close: 'Schließen' } });
 * ```
 */
export function extendLocale(base: Locale, overrides: LocaleOverrides): Locale {
  const merge = (
    into: Record<string, unknown>,
    from: Record<string, unknown>,
  ): Record<string, unknown> => {
    const out: Record<string, unknown> = { ...into };

    for (const [key, value] of Object.entries(from)) {
      if (value === undefined) {
        continue;
      }

      out[key] =
        isSection(value) && isSection(into[key])
          ? merge(into[key] as Record<string, unknown>, value)
          : value;
    }

    return out;
  };

  return merge(
    base as unknown as Record<string, unknown>,
    overrides as Record<string, unknown>,
  ) as unknown as Locale;
}
