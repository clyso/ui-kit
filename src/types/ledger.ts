/** How much an action can hurt: the entry's colour, the filter's classes. */
export const LEDGER_IMPACTS = ['destructive', 'high', 'routine'] as const;

export type LedgerImpact = (typeof LEDGER_IMPACTS)[number];

/** The ledger's filter: everything, one class of action, or the bots. */
export const LEDGER_FILTERS = ['all', 'destructive', 'config', 'bots'] as const;

export type LedgerFilter = (typeof LEDGER_FILTERS)[number];

/** Who did it: a person, or a bot acting for one. */
export interface LedgerActor {
  /** Their name, or the bot's: "Camila Ortega", "flux-cd". */
  name: string;
  /** What they are: "SRE · platform", "bot · automation". */
  role?: string;
  /**
   * How it reached the cluster: "via web · MFA · 84.16.219.4". A bot's line
   * names the human change behind it: "on behalf of @lho".
   */
  via?: string;
  /** An automation: Ansible, a GitOps reconcile, a scheduled job. */
  bot?: boolean;
  /** The avatar's letters; left out, taken from the name ("CO"). */
  initials?: string;
}

/** One record of the trust ledger: when, what, why, who. */
export interface LedgerRecord {
  /** Unique: the selection and `v-model:selected-key` carry it. */
  id: string;
  /** When it happened: shown in UTC, with how long ago. */
  at: Date | number | string;
  /** Its class: `destructive` red, `high` (high-impact config) amber. */
  impact: LedgerImpact;
  /** The verb and the kind of thing: "Delete · bucket". */
  action: string;
  /** The thing itself, by its full name: "mcb-archive-2024-q3". */
  target: string;
  /** Why, as the operator wrote it: required for a destructive action. */
  reason?: string;
  /** The impact in short facts: "2.4 TB freed", "incident: none". */
  facts?: string[];
  /** Who did it. */
  actor: LedgerActor;
}

/** The words of a ledger, for translation. */
export interface LedgerLabels {
  /** The filter's choice for every entry. */
  all: string;
  /**
   * The filter's choice for destructive actions, and a destructive
   * entry's class as a screen reader hears it.
   */
  destructive: string;
  /** The filter's choice for high-impact config changes. */
  config: string;
  /** The filter's choice for automation. */
  bots: string;
  /** Accessible name of the filter. */
  filter: string;
  /** In place of the entries when none match. */
  empty: string;
  /** After a bot's name, so it is never taken for a person. */
  bot: string;
  /** A high-impact entry's class as a screen reader hears it. */
  high: string;
  /** A routine entry's class as a screen reader hears it. */
  routine: string;
}
