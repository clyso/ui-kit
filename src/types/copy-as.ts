import type { Key } from './key';
/** One way to write down an operation, such as a chorusctl command, a curl call or a manifest. */
export interface CopyFormat {
  /** Identifies the format. It must be unique among the formats. */
  key: Key;
  /** The name of the format in the menu, such as "chorusctl" or "curl". */
  label: string;
  /** The text copied to the clipboard: the operation, filled in with the form's values. */
  code: string;
  /** A second line in the menu that says what the format is for ("for a runbook"). */
  description?: string;
}
