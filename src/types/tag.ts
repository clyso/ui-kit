/** What a tag or a badge says about its thing; the colour only reinforces it. */
export const STATUS_TYPES = [
  'success',
  'info',
  'warning',
  'error',
  'neutral',
  'brand',
] as const;

export type StatusType = (typeof STATUS_TYPES)[number];
