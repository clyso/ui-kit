/**
 * Languages a code block, a code editor and a diff view colour, grouped:
 * plain text; commands; data and configs; the web; SDK languages; queries
 * and schemas; build and server files; text. `text` is shown as it is.
 */
export const CODE_LANGUAGES = [
  'text',
  'shell',
  'powershell',
  'json',
  'yaml',
  'toml',
  'ini',
  'properties',
  'xml',
  'typescript',
  'javascript',
  'html',
  'css',
  'vue',
  'python',
  'go',
  'java',
  'kotlin',
  'csharp',
  'c',
  'cpp',
  'rust',
  'ruby',
  'php',
  'swift',
  'sql',
  'graphql',
  'protobuf',
  'dockerfile',
  'makefile',
  'nginx',
  'markdown',
  'diff',
] as const;

export type CodeLanguage = (typeof CODE_LANGUAGES)[number];
