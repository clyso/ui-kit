/** How much harm an action can do. It sets the entry's colour and is used by the ledger's filter. */
export const LEDGER_IMPACTS = ['destructive', 'high', 'routine'] as const;

export type LedgerImpact = (typeof LEDGER_IMPACTS)[number];

/** The ledger's filter: all entries, one kind of action, or the bots' actions only. */
export const LEDGER_FILTERS = ['all', 'destructive', 'config', 'bots'] as const;

export type LedgerFilter = (typeof LEDGER_FILTERS)[number];

/** Who did the action: a person, or a bot acting for a person. */
export interface LedgerActor {
  /** The name of the person or bot, such as "Camila Ortega" or "flux-cd". */
  name: string;
  /** Their role, such as "SRE · platform" or "bot · automation". */
  role?: string;
  /**
   * How the action reached the cluster, such as "via web · MFA ·
   * 84.16.219.4". For a bot, name the person whose change it carried out,
   * such as `on behalf of @lho`.
   */
  via?: string;
  /** Marks an automation, such as Ansible, a GitOps sync or a scheduled job. */
  bot?: boolean;
  /** The letters in the avatar. When not set, they are taken from `name` ("CO"). */
  initials?: string;
}

/** One record of the ledger: when, what, why and who. */
export interface LedgerRecord {
  /** A unique id. `v-model:selected-key` uses it to say which entry is selected. */
  id: string;
  /** When it happened. It is shown in UTC, together with how long ago it was. */
  at: Date | number | string;
  /** How much harm the action can do: `destructive` (shown in red), `high` for a high-impact config change (amber), or `routine`. */
  impact: LedgerImpact;
  /** What was done and to what kind of thing, such as "Delete · bucket". */
  action: string;
  /** The full name of the thing the action was done to, such as "mcb-archive-2024-q3". */
  target: string;
  /** Why it was done, in the operator's own words. Give it for every destructive action. */
  reason?: string;
  /** The result of the action as short facts, such as "2.4 TB freed" or "incident: none". */
  facts?: string[];
  /** Who did the action. */
  actor: LedgerActor;
}

/** The words of a `CLedger`, set through its `labels` prop. Each word you set replaces the locale's word. */
export interface LedgerLabels {
  /** The filter option that shows all entries. */
  all: string;
  /**
   * The filter option for destructive actions. Screen readers also read it
   * for a destructive entry.
   */
  destructive: string;
  /** The filter option for high-impact config changes. */
  config: string;
  /** The filter option for the bots' actions. */
  bots: string;
  /** The name of the filter that screen readers read. */
  filter: string;
  /** The message shown when there are no entries to show. */
  empty: string;
  /** The word screen readers read after a bot's name, so that it is not taken for a person. */
  bot: string;
  /** What screen readers read for a high-impact entry. */
  high: string;
  /** What screen readers read for a routine entry. */
  routine: string;
}
