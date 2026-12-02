/**
 * A colour by what it means, one set for every component with a `color`:
 * `neutral` a fact with no urgency, `info` context, `success` done,
 * `warning` a risk, `error` a failure, `primary` news in the product's own
 * colour that is none of these. Each component takes the ones it draws.
 */
export const COLORS = [
  'neutral',
  'primary',
  'info',
  'success',
  'warning',
  'error',
] as const;

export type Color = (typeof COLORS)[number];
