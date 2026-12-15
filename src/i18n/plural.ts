/**
 * Picks the form of a word for a count, by the language's own rules
 * (`Intl.PluralRules`): English has `one` and `other`; Russian `one`,
 * `few`, `many`; Japanese only `other`. A form the language has but the
 * caller left out falls back to `other`.
 *
 * ```ts
 * plural('ru', 3, { one: 'строка', few: 'строки', many: 'строк', other: 'строки' })
 * ```
 */
export function plural(
  code: string,
  count: number,
  forms: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string },
): string {
  let rule: Intl.LDMLPluralRule = 'other';

  try {
    rule = new Intl.PluralRules(code).select(count);
  } catch {
    // An unknown tag: the `other` form.
  }

  return forms[rule] ?? forms.other;
}
