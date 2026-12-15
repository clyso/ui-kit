/**
 * The size of an avatar in pixels: `xs` is 16, for a chip inside text; `sm`
 * is 24, for a dense row; `md` is 32; `lg` is 40, for a profile.
 */
export const AVATAR_SIZES = ['xs', 'sm', 'md', 'lg'] as const;

export type AvatarSize = (typeof AVATAR_SIZES)[number];

/**
 * The shape of an avatar: `circle`, or `square` with rounded corners. You
 * can use the two shapes to tell two kinds apart, such as people and bots.
 */
export const AVATAR_SHAPES = ['circle', 'square'] as const;

export type AvatarShape = (typeof AVATAR_SHAPES)[number];

/** One person or bot in a `CAvatarGroup`. */
export interface AvatarGroupItem {
  /** The name. The initials are taken from it, and the tooltip of the `+N` circle lists it. */
  name: string;
  /** The address of a picture. The initials show while it loads and if it fails to load. */
  src?: string;
  /** Initials to show instead of those taken from `name`. */
  initials?: string;
  /** A shape for this item only, for example a square bot among round people. */
  shape?: AvatarShape;
}
