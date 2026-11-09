/** Languages a code block highlights. `text` is shown as it is. */
export const CODE_LANGUAGES = [
  'text',
  'shell',
  'json',
  'yaml',
  'ini',
  'typescript',
  'html',
  'vue',
] as const;

export type CodeLanguage = (typeof CODE_LANGUAGES)[number];
