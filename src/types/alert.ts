/**
 * What an alert says about a page or a section, least urgent first. Pick
 * the lowest one that is true.
 */
export const ALERT_TYPES = [
  'neutral',
  'info',
  'success',
  'warning',
  'error',
] as const;

export type AlertType = (typeof ALERT_TYPES)[number];
