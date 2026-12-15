/**
 * How `CTime` writes a moment: `relative` ("5 minutes ago"); `date`, `time`
 * (the clock) or `datetime` in the reader's time zone; or `utc`
 * ("14:22:18 UTC").
 */
export const TIME_FORMATS = [
  'relative',
  'date',
  'time',
  'datetime',
  'utc',
] as const;

export type TimeFormat = (typeof TIME_FORMATS)[number];
