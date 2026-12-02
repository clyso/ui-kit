export const SKELETON_TYPES = ['block', 'text', 'round'] as const;

export type SkeletonType = (typeof SKELETON_TYPES)[number];

/** A length: a number of pixels, or any CSS length (`'60%'`, `'2em'`). */
export type SkeletonLength = number | string;
