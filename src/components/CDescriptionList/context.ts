import type { ComputedRef, InjectionKey } from 'vue';

export interface DescriptionListContext {
  /** Columns in use now: fewer than asked when the list is narrow. */
  columns: ComputedRef<number>;
  /** Labels to the left of their values, or above them. */
  placement: ComputedRef<'left' | 'top'>;
  /** A first load: each value a skeleton. A refresh keeps the values. */
  firstLoad: ComputedRef<boolean>;
  /** What a screen reader says for a value left empty; `undefined`, the locale's. */
  noValueLabel: ComputedRef<string | undefined>;
}

export const DESCRIPTION_LIST_KEY: InjectionKey<DescriptionListContext> =
  Symbol('CDescriptionList');
