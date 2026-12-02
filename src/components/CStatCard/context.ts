import type { ComputedRef, InjectionKey } from 'vue';

/** A stat card's status, for a sparkline in its `#chart` to follow. */
export const STAT_CARD_TYPE_KEY: InjectionKey<
  ComputedRef<'neutral' | 'info' | 'success' | 'warning' | 'error'>
> = Symbol('CStatCard type');
