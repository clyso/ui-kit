/**
 * What an alert says about a page or a section, least urgent first. Pick
 * the lowest one that is true; `primary` is news in the product's own
 * colour that is none of the others.
 */
export const ALERT_TYPES = [
  'neutral',
  'primary',
  'info',
  'success',
  'warning',
  'error',
] as const;

export type AlertType = (typeof ALERT_TYPES)[number];
