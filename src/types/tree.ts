import type { Key } from './key';
import type { IconName } from '../icons/registry';

/**
 * One row of a `CTree`: a folder when it has `children`, or when `isLeaf` is
 * `false` and the children come later from `onLoad`; a leaf otherwise. `K`
 * is the keys' type and `D` the app's `data`, so the tree's events, slots
 * and `v-model`s hand them back as they went in.
 */
export interface TreeNode<K extends Key = Key, D = unknown> {
  /** Unique in the whole tree. `v-model`s carry it. */
  key: K;
  /** The row's text: a bucket, a prefix, a file. */
  label: string;
  /** What the folder holds. Leave out, with `isLeaf: false`, to load it on opening. */
  children?: TreeNode<K, D>[];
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
  data?: D;
}
