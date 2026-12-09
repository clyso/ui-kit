import type { InjectionKey, Ref, Slots } from 'vue';
import type { Key } from '../../types/key';
import type { TreeNode } from '../../types/tree';

export type CheckState = 'on' | 'off' | 'mixed';

/** What a branch of the tree asks of the tree it is in. */
export interface TreeContext {
  focusedKey: Ref<Key | null>;
  hasStop: (key: Key) => boolean;
  checkable: Ref<boolean>;
  selectable: Ref<boolean>;
  showIcon: Ref<boolean>;
  slots: Slots;
  childrenOf: (node: TreeNode) => TreeNode[] | undefined;
  isFolder: (node: TreeNode) => boolean;
  isOpen: (key: Key) => boolean;
  isLoading: (key: Key) => boolean;
  loadingLabel: Ref<string>;
  isSelected: (key: Key) => boolean;
  checkState: (node: TreeNode) => CheckState;
  onRowClick: (node: TreeNode) => void;
  onChevronClick: (node: TreeNode) => void;
  onCheck: (node: TreeNode) => void;
  onCheckClick: (node: TreeNode) => void;
  onFocus: (key: Key) => void;
}

export const TREE_KEY: InjectionKey<TreeContext> = Symbol('tree');

/**
 * What a tree select gives the tree in its panel, and gets back from it:
 * the panel scrolls the tree, and the select shows a row or puts the focus
 * on it.
 */
export interface TreeHost {
  /** The box the tree scrolls in. */
  scroller: Ref<HTMLElement | null>;
  /**
   * Set by the tree: puts the focus on a row, drawn first if it is not;
   * with no key, on the row holding the Tab stop.
   */
  focus: ((key?: Key) => void) | null;
  /**
   * Set by the tree: scrolls a row into view, drawn first if it is not,
   * and makes it the Tab stop; the focus stays where it is.
   */
  reveal: ((key?: Key) => void) | null;
}

export const TREE_HOST_KEY: InjectionKey<TreeHost> = Symbol('tree-host');
