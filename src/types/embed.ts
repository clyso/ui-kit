/** The state an embed card stamps: its chip, and its border. */
export interface EmbedState {
  /** In one or two words: "Healthy", "Degraded", "Critical". */
  label: string;
  /** Its colour; with `warning` and `error` the card's border takes it too. */
  type: 'success' | 'info' | 'warning' | 'error' | 'neutral';
  /** The rate that made it that colour: "142 ops/s · 38 ms p50". */
  detail?: string;
}

/** One of an embed card's four numbers: never naked, always with its qualifier. */
export interface EmbedMetric {
  /** What it measures: "Capacity". */
  label: string;
  /** The number with its unit: "68 %". */
  value: string;
  /** Its trend or qualifier: "↑ 2.1% / wk", "0 stale · 0 degraded". */
  sub?: string;
}

/** A line of an incident's timeline. */
export interface EmbedEvent {
  /** When, as it reads in the timeline: "02:14 UTC". */
  time: string;
  /** What happened. */
  text: string;
}
