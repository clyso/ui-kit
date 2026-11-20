// A letter or a digit: never a bracket, a quote or a dot.
const WORD_CHARACTER = /[\p{L}\p{N}]/u;

let segmenter: Intl.Segmenter | null | undefined;

// What a reader sees as one character: an accented letter, an emoji with
// its modifiers. Without `Intl.Segmenter`, code points.
function characters(word: string): string[] {
  if (segmenter === undefined) {
    segmenter =
      typeof Intl !== 'undefined' && 'Segmenter' in Intl
        ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
        : null;
  }

  return segmenter
    ? Array.from(segmenter.segment(word), (part) => part.segment)
    : [...word];
}

/**
 * An avatar's letters: "Camila Ortega" → "CO", "flux-cd" → "FC",
 * "t.weber@example.com" → "TW", "@octocat" → "O". Only letters and digits
 * count; a blank name gives none.
 */
export function initialsOf(name: string): string {
  // An address: the part before the @ names the person. A handle
  // ("@octocat") is a name with an @ in front.
  const at = name.indexOf('@');
  const local = at > 0 ? name.slice(0, at) : name.replace(/^@+/, '');

  // Each letter upper-cased on its own, kept to one character: "ß" is
  // "SS" in capitals, and only its first "S" is an initial.
  return local
    .split(/[\s\-_.]+/)
    .map((word) => characters(word).find((part) => WORD_CHARACTER.test(part)))
    .filter((first): first is string => first !== undefined)
    .slice(0, 2)
    .map((first) => characters(first.toUpperCase())[0])
    .join('');
}
