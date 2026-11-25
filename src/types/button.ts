export const BUTTON_VARIANTS = [
  'primary',
  'secondary',
  'tertiary',
  'ghost',
  'link',
  'link-accent',
  'danger',
  'danger-outline',
] as const;

export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

export const BUTTON_SIZES = ['xs', 'sm', 'md', 'lg', 'touch'] as const;

export type ButtonSize = (typeof BUTTON_SIZES)[number];
