import type { Color } from './color';

/**
 * How a button looks, as in Nuxt UI: `solid` a fill, `outline` an edge,
 * `soft` a soft fill with no edge, `ghost` nothing until pointed at, `link`
 * inline text.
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
