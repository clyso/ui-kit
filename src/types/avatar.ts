/** `xs` 16 inside a chip, `sm` 24 in a dense row, `md` 32, `lg` 40 on a profile. */
export const AVATAR_SIZES = ['xs', 'sm', 'md', 'lg'] as const;

export type AvatarSize = (typeof AVATAR_SIZES)[number];

/**
 * `circle`, or `square` with rounded corners. Two shapes can tell two
 * kinds apart: people and bots, people and teams.
 */
export const AVATAR_SHAPES = ['circle', 'square'] as const;

export type AvatarShape = (typeof AVATAR_SHAPES)[number];
