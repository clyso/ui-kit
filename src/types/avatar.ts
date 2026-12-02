/** `xs` 16 inside a chip, `sm` 24 in a dense row, `md` 32, `lg` 40 on a profile. */
export const AVATAR_SIZES = ['xs', 'sm', 'md', 'lg'] as const;

export type AvatarSize = (typeof AVATAR_SIZES)[number];

/**
 * `circle`, or `square` with rounded corners. Two shapes can tell two
 * kinds apart: people and bots, people and teams.
 */
export const AVATAR_SHAPES = ['circle', 'square'] as const;

export type AvatarShape = (typeof AVATAR_SHAPES)[number];

/** One person (or bot) in an avatar group. */
export interface AvatarGroupItem {
  /** Their name: the letters come from it, and the tooltip of `+N` lists it. */
  name: string;
  /** A picture; the letters show while it loads and if it fails. */
  src?: string;
  /** The letters, in place of those taken from `name`. */
  initials?: string;
  /** Their own shape: a bot square among people. */
  shape?: AvatarShape;
}
