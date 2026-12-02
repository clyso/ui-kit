/**
 * Where a floating panel goes from its trigger: a side, and along it the
 * trigger's start, middle (no suffix) or end. It flips to the opposite side
 * when there is no room.
 */
export const POPOVER_PLACEMENTS = [
  'top',
  'top-start',
  'top-end',
  'bottom',
  'bottom-start',
  'bottom-end',
  'left',
  'left-start',
  'left-end',
  'right',
  'right-start',
  'right-end',
] as const;

export type PopoverPlacement = (typeof POPOVER_PLACEMENTS)[number];

/**
 * What opens a popover: a `click`, the pointer resting (`hover`), the
 * keyboard's or a click's `focus`, or only the app (`manual`, through
 * `v-model:show`).
 */
export type PopoverTrigger = 'click' | 'hover' | 'focus' | 'manual';
