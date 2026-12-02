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
