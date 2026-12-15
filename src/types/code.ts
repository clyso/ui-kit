/**
 * The languages that `CCodeBlock`, `CCodeEditor` and `CDiffView` can colour.
 * They are grouped in this order: plain text, shell commands, data and config
 * formats, web languages, programming languages used by SDKs, query and
 * schema languages, build and server files, and text formats. `text` is not
 * coloured at all.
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
