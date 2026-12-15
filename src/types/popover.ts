/**
 * Where a floating panel appears next to its trigger. The first word is the
 * side. The suffix `-start` or `-end` lines the panel up with the start or the
 * end of the trigger; with no suffix, the panel is centred on it. When there
 * is no room, the panel flips to the opposite side.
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
 * What opens a popover: a `click`, the pointer resting on the trigger
 * (`hover`), the trigger getting the focus from the keyboard or a click
 * (`focus`), or only the app (`manual`, through `v-model:show`).
 */
export type PopoverTrigger = 'click' | 'hover' | 'focus' | 'manual';
