import { CTree } from '../../src';
import TreeCheck from './live/TreeCheck.vue';
import treeCheckSource from './live/TreeCheck.vue?raw';
import TreeDetails from './live/TreeDetails.vue';
import treeDetailsSource from './live/TreeDetails.vue?raw';
import TreeIcons from './live/TreeIcons.vue';
import treeIconsSource from './live/TreeIcons.vue?raw';
import TreeLazy from './live/TreeLazy.vue';
import treeLazySource from './live/TreeLazy.vue?raw';
import TreeScene from './live/TreeScene.vue';
import TreeSlots from './live/TreeSlots.vue';
import treeSlotsSource from './live/TreeSlots.vue?raw';
import TreeStates from './live/TreeStates.vue';
import treeStatesSource from './live/TreeStates.vue?raw';
import { BUCKETS } from './tree-data';
import type { ComponentDemo } from '../types';

export const cTreeDemo: ComponentDemo = {
  name: 'CTree',
  summary:
    'Things inside things: buckets and their prefixes, IAM groups, config files. `data` is the nodes, `v-model:expandedKeys` the open folders, `v-model:selectedKey` the chosen row, `checkable` adds checkboxes and `onLoad` fetches a folder when it first opens. To pick from a tree in a form, `CTreeSelect`.',
  component: CTree,
  scene: TreeScene,
  playgroundProps: {
    ariaLabel: 'Buckets',
    data: BUCKETS,
    selectedKey: 'photos-frankfurt/2026/05/',
    defaultExpandAll: true,
  },
  playgroundNames: { data: 'buckets' },
  playgroundModels: ['checkedKeys', 'expandedKeys'],
  propOptions: {
    selectedKey: [
      'photos-frankfurt/2026/05/',
      'photos-frankfurt/thumbs/',
      'backups-stockholm',
    ],
  },
  examples: [
    {
      title: 'Custom row content',
      description:
        "The `#label` slot replaces the row's text and the `#suffix` slot its end; both get `{ node }`. Keep what the slots read in the node's `data`: here a bucket's status `CTag` and its object count, while prefixes fall back to their `meta`.",
      items: [],
      live: { component: TreeSlots, source: treeSlotsSource },
    },
    {
      title: 'Loading and empty',
      description:
        'Set `loading` while the top level is on its way: with no rows yet the tree shows skeleton rows, with rows it dims them under a spinner until the new ones arrive (press Reload). With empty `data` the tree shows `emptyText`; to offer an action, put a `CResult` with `size="sm"` and a button into the `#empty` slot.',
      items: [],
      live: { component: TreeStates, source: treeStatesSource },
    },
    {
      title: 'Icons',
      description:
        'A node\'s `icon` takes any kit icon name in place of the folder or file icon: a bucket, a prefix, an archive, a database dump. `:show-icon="false"` drops the icons from every row.',
      items: [],
      live: { component: TreeIcons, source: treeIconsSource },
    },
    {
      title: 'Details of the picked node',
      description:
        'Bind `v-model:selected-key` to keep the chosen row, and handle `@select` to get the whole node: here it fills a `CDescriptionList` beside the tree. Enter selects the focused row, as a click does. On a narrow screen the details go under the tree.',
      items: [],
      live: { component: TreeDetails, source: treeDetailsSource },
    },
    {
      title: 'Loading on opening',
      description:
        'A node with `isLeaf: false` and no `children` is a folder whose contents `onLoad` fetches the first time it opens. A rejected promise leaves the folder shut, to be opened again: here `quarantine/` fails once. An empty folder opens to nothing.',
      items: [],
      live: { component: TreeLazy, source: treeLazySource },
    },
    {
      title: 'Checkboxes',
      description:
        '`checkable` puts a checkbox on every row. Checking a folder checks all it holds; a fully checked folder is listed in `v-model:checkedKeys` too. [[space]] checks the focused row. With `:selectable="false"` a click only opens and closes.',
      items: [],
      live: { component: TreeCheck, source: treeCheckSource },
    },
  ],
};
