export const SPINNER_SIZES = ['sm', 'md', 'lg', 'inherit'] as const;

export type SpinnerSize = (typeof SPINNER_SIZES)[number];
