export const BOOLEAN_INDICATOR_SIZES = ['sm', 'md'] as const;

export type BooleanIndicatorSize = (typeof BOOLEAN_INDICATOR_SIZES)[number];

/** The words of a yes/no indicator, for translation ("Ja", "On", "Enabled"). */
export interface BooleanLabels {
  /** `true`. */
  yes: string;
  /** `false`. */
  no: string;
  /** `null`: not known, not loaded, does not apply. */
  unknown: string;
}
