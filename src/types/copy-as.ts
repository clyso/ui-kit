import type { Key } from './key';
/** One way to write an action down: as a chorusctl call, a curl, a manifest. */
export interface CopyFormat {
  /** Unique among the formats. */
  key: Key;
  /** Its name in the menu: "chorusctl", "curl". */
  label: string;
  /** What is put on the clipboard: the action, filled in with the form's values. */
  code: string;
  /** A second line in the menu: what it is for ("for a runbook"). */
  description?: string;
}
