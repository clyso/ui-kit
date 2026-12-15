import type { Color } from './color';

/**
 * How a button looks: `solid` has a fill, `outline` has a border, `soft` has
 * a light fill and no border, `ghost` shows nothing until the pointer is
 * over it, and `link` is inline text.
 */
export const BUTTON_VARIANTS = [
  'solid',
  'outline',
  'soft',
  'ghost',
  'link',
] as const;

export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

/** The colours a button takes, from the kit's one set of colours. */
export const BUTTON_COLORS = [
  'neutral',
  'primary',
  'info',
  'success',
  'warning',
  'error',
] as const satisfies readonly Color[];

export type ButtonColor = (typeof BUTTON_COLORS)[number];

export const BUTTON_SIZES = ['xs', 'sm', 'md', 'lg', 'touch'] as const;

export type ButtonSize = (typeof BUTTON_SIZES)[number];
