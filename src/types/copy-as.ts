import type { CodeLanguage } from './code';

/** One way to write an action down: as a chorusctl call, a curl, a manifest. */
export interface CopyFormat {
  /** Unique among the formats; `v-model:format` carries it. */
  key: string;
  /** Its name in the menu and on the button: "chorusctl", "curl". */
  label: string;
  /** What is put on the clipboard: the action, filled in with the form's values. */
  code: string;
  /** How the code is coloured where it is shown. */
  language?: CodeLanguage;
  /** A second line in the menu: what it is for ("for a runbook"). */
  description?: string;
}
