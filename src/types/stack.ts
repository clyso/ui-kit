/**
 * The space between the items of a `CStack` or a `CSpace`: a step of the
 * spacing scale by name (`'4'` is `--space-4`, 16 px), or `stack`, a step
 * that follows the density, like the space between a form's fields (16 px
 * in cozy, 10 px in compact, 24 px in comfortable).
 */
export const STACK_GAPS = [
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '9b',
  '10',
  '12',
  'stack',
] as const;

export type StackGap = (typeof STACK_GAPS)[number];

export const STACK_DIRECTIONS = ['vertical', 'horizontal'] as const;

export type StackDirection = (typeof STACK_DIRECTIONS)[number];

export const STACK_ALIGNS = [
  'start',
  'center',
  'end',
  'baseline',
  'stretch',
] as const;

export type StackAlign = (typeof STACK_ALIGNS)[number];

export const STACK_JUSTIFIES = [
  'start',
  'center',
  'end',
  'space-between',
  'space-around',
  'space-evenly',
] as const;

export type StackJustify = (typeof STACK_JUSTIFIES)[number];

export const STACK_TAGS = [
  'div',
  'section',
  'header',
  'footer',
  'nav',
  'ul',
  'ol',
  'li',
] as const;

export type StackTag = (typeof STACK_TAGS)[number];
