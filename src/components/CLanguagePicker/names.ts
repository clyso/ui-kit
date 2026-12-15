/**
 * A language's name as `inLanguage` writes it, capitalised as a menu
 * shows it: `languageName('de', 'de')` is "Deutsch", `languageName('de',
 * 'fr')` "Allemand". The browser knows the names (`Intl.DisplayNames`);
 * where it does not, the tag itself.
 */
export function languageName(tag: string, inLanguage: string): string {
  if (!tag) {
    return '';
  }

  try {
    const name = new Intl.DisplayNames([inLanguage || tag], {
      type: 'language',
    }).of(tag);

    if (!name || name === tag) {
      return tag;
    }

    // "français", "español": a menu starts each entry with a capital, in
    // the language's own rules.
    return name.charAt(0).toLocaleUpperCase(inLanguage || tag) + name.slice(1);
  } catch {
    return tag;
  }
}

/**
 * The letters an avatar shows for a language: its language code in
 * capitals, "EN", "DE", "ZH". A region or script after it (`pt-BR`,
 * `zh-Hans`) is left out: two letters read well, and the name in the menu
 * tells the variants apart.
 */
export function languageShort(tag: string): string {
  return tag.split(/[-_]/)[0]?.toUpperCase() ?? '';
}
