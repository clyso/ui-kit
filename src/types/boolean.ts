export const BOOLEAN_INDICATOR_SIZES = ['sm', 'md'] as const;

export type BooleanIndicatorSize = (typeof BOOLEAN_INDICATOR_SIZES)[number];

/**
 * The words of a `CBooleanIndicator`, set through its `labels` prop. Each
 * word you set replaces the locale's word.
 */
export interface BooleanLabels {
  /** The word for `true`. */
  yes: string;
  /** The word for `false`. */
  no: string;
  /** The word for `null`: the value is not known, not loaded yet or does not apply. */
  unknown: string;
}
