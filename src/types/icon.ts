export const ICON_SIZES = [
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  '3xl',
  '4xl',
  'inherit',
] as const;

export type IconSize = (typeof ICON_SIZES)[number];
