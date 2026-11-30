import type { ComputedRef, InjectionKey } from 'vue';

export interface DescriptionListContext {
  /** Columns in use now: fewer than asked when the list is narrow. */
  columns: ComputedRef<number>;
  /** Labels to the left of their values, or above them. */
  placement: ComputedRef<'left' | 'top'>;
  loading: ComputedRef<boolean>;
  /** What a screen reader says for a value left empty. */
  noValueLabel: ComputedRef<string>;
}

export const DESCRIPTION_LIST_KEY: InjectionKey<DescriptionListContext> =
  Symbol('CDescriptionList');
