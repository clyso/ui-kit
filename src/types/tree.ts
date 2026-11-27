import type { IconName } from '../icons/registry';

/** A node's key: unique in the whole tree, as Ant's `key` and naive's `key`. */
export type TreeKey = string | number;

/**
 * One row of a `CTree`: a folder when it has `children`, or when `isLeaf` is
 * `false` and the children come later from `onLoad`; a leaf otherwise.
 */
export interface TreeNode {
  /** Unique in the whole tree. `v-model`s carry it. */
  key: TreeKey;
  /** The row's text: a bucket, a prefix, a file. */
  label: string;
  /** What the folder holds. Leave out, with `isLeaf: false`, to load it on opening. */
  children?: TreeNode[];
  /**
   * `false`: a folder whose children `onLoad` fetches when it opens. Leave
   * out to tell by `children`.
   */
  isLeaf?: boolean;
  /** In place of the folder or file icon. */
  icon?: IconName;
  /** At the row's end, in mono: a size, a count ("847 GiB", "1.2 M obj"). */
  suffix?: string;
  /** Shown, opened and closed, but not selected or checked. */
  disabled?: boolean;
  /**
   * The app's own object behind the row (a bucket, a prefix record): handed
   * back with the node in events and slots, never read by the tree.
   */
  data?: unknown;
}
