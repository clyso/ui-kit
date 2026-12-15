import type { Key } from './key';
import type { IconName } from '../icons/registry';

/**
 * One node of a `CTree` or a `CTreeSelect`: a row that is either a folder or
 * a leaf (an item with nothing inside). A node is a folder when it has
 * `children`, or when it has `isLeaf: false` and its children are loaded
 * later by `onLoad`. Any other node is a leaf. `K` is the type of the keys,
 * and `D` is the type of your own `data`; the component's events, slots and
 * `v-model`s give them back with the same types.
 */
export interface TreeNode<K extends Key = Key, D = unknown> {
  /**
   * A key that no other node in the whole tree has. The `v-model`s hold
   * these keys.
   */
  key: K;
  /**
   * The text of the row, such as the name of a bucket, a prefix or a file.
   * `CTreeSelect` also searches in it.
   */
  label: string;
  /**
   * The nodes inside this folder. To load them only when the folder is
   * opened, leave this out and set `isLeaf: false`.
   */
  children?: TreeNode<K, D>[];
  /**
   * Set it to `false` for a folder whose children are not known yet: the
   * component calls `onLoad` to fetch them the first time the folder opens.
   * If you leave it out, the node is a folder when it has `children`.
   */
  isLeaf?: boolean;
  /** An icon to show instead of the usual folder or file icon. */
  icon?: IconName;
  /**
   * A short text at the end of the row, in a monospace font, such as a size
   * or a count ("847 GiB", "1.2 M obj").
   */
  suffix?: string;
  /**
   * Shows the node dimmed: it cannot be selected or checked. A disabled
   * folder can still be opened and closed.
   */
  disabled?: boolean;
  /**
   * Your own object behind the row, such as a bucket record. The component
   * never reads it; it only gives it back with the node in events and
   * slots.
   */
  data?: D;
}
