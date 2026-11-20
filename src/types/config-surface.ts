/** The three ways a config surface shows one config. */
export const CONFIG_VIEWS = ['form', 'yaml', 'diff'] as const;

export type ConfigView = (typeof CONFIG_VIEWS)[number];

/** A key whose live value is not the one in Git. */
export interface DriftEntry {
  /** The key's path: "spec.interval". */
  key: string;
  /** The value in Git, the canonical one. */
  git: string;
  /** The value on the cluster now. */
  live: string;
}

/** The words of a config surface, for translation. */
export interface ConfigSurfaceLabels {
  /** The view switch's form choice. */
  form: string;
  /** The view switch's YAML choice. */
  yaml: string;
  /** The view switch's diff choice. */
  diff: string;
  /** The apply bar's button that throws the changes away. */
  discard: string;
  /** The apply bar's button that opens the diff. */
  showDiff: string;
  /** The apply bar's main button. */
  apply: string;
  /** The apply bar's summary: "1 change pending". */
  pending: (count: number) => string;
  /** The drift alert's title: "3 keys have drifted from Git". */
  drifted: (count: number) => string;
  /** The drift table's key column, read by screen readers only. */
  key: string;
  /** The drift table's Git column. */
  git: string;
  /** The drift table's live column. */
  live: string;
  /** The drift's button that keeps the live values. */
  adopt: string;
  /** The drift's button that restores Git's values. */
  reconcile: string;
  /** Accessible name of the view switch. */
  viewLabel: string;
}
