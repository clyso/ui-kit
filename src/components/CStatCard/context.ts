import type { ComputedRef, InjectionKey } from 'vue';

/** The colour of a stat card, passed to a sparkline in its `#chart` slot. */
export const STAT_CARD_TYPE_KEY: InjectionKey<
  ComputedRef<'neutral' | 'info' | 'success' | 'warning' | 'error'>
> = Symbol('CStatCard type');
