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
import TreeVirtual from './live/TreeVirtual.vue';
import treeVirtualSource from './live/TreeVirtual.vue?raw';

export const cTreeDemo: ComponentDemo = {
  name: 'CTree',
  summary:
    'A tree shows nested items as rows that open and close, like folders in a file manager. Use it for data where things contain other things, such as buckets and their prefixes, IAM groups, or config files. To let the user pick a value from a tree in a form, use `CTreeSelect`. Pass the nodes in `data`; each node’s `children` hold the level below it. Bind `v-model:expandedKeys` for the open folders and `v-model:selectedKey` for the selected row. `checkable` adds checkboxes, and `onLoad` loads a folder’s contents the first time it opens.',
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
        "The `#label` slot replaces the row's text, and the `#suffix` slot replaces the content at the row's end. Both slots receive `{ node }`. Keep the values the slots need in the node's `data`. Here a bucket shows a status `CTag` and its object count, and a prefix shows its own `suffix` instead.",
      items: [],
      live: { component: TreeSlots, source: treeSlotsSource },
    },
    {
      title: 'Loading and empty',
      description:
        'Set `loading` while the top level loads. With no rows yet, the tree shows skeleton rows. With rows already shown, it dims them under a spinner until the new rows arrive (press Reload to see it). With empty `data`, the tree shows an empty state titled with `emptyText`. To offer an action there, put a `CResult` with `size="sm"` and a button into the `#empty` slot.',
      items: [],
      live: { component: TreeStates, source: treeStatesSource },
    },
    {
      title: 'Icons',
      description:
        'Set a node\'s `icon` to any kit icon name to replace its folder or file icon, for example for a bucket, a prefix, an archive or a database dump. `:show-icon="false"` hides the icons on every row.',
      items: [],
      live: { component: TreeIcons, source: treeIconsSource },
    },
    {
      title: 'Details of the selected node',
      description:
        'Bind `v-model:selected-key` to keep the selected row, and handle `@select` to get the whole node. Here the node fills a `CDescriptionList` beside the tree. Enter selects the focused row, as a click does. On a narrow screen, the details move under the tree.',
      items: [],
      live: { component: TreeDetails, source: treeDetailsSource },
    },
    {
      title: 'Loading a folder when it opens',
      description:
        'A node with `isLeaf: false` and no `children` is a folder whose contents `onLoad` loads the first time it opens. If the promise is rejected, the folder stays closed, and the user can try again; here `quarantine/` fails once. A folder with no contents opens and shows nothing.',
      items: [],
      live: { component: TreeLazy, source: treeLazySource },
    },
    {
      title: 'Checkboxes',
      description:
        '`checkable` adds a checkbox to every row. Checking a folder checks everything inside it, and a folder whose contents are all checked is listed in `v-model:checkedKeys` too. [[space]] checks the focused row. With `:selectable="false"`, a click on a row only opens or closes it.',
      items: [],
      live: { component: TreeCheck, source: treeCheckSource },
    },
    {
      title: 'Thousands of nodes',
      description:
        '`virtual-scroll` renders only the rows in view, plus a few beyond each edge. Here a CRUSH map of 10,006 nodes (five racks of forty hosts with 49 OSDs each, all open) scrolls smoothly. The tree then scrolls inside itself, so give it a height; here it is `max-height` in its `style`. Every row is assumed to be as tall as the first rows rendered, which depends on the density, so keep each row to one line. Folders open and close at once, without the sliding animation. Everything else works as in any tree, over all rows, rendered or not: the arrow keys, [[home]] and [[end]], typing a name to find it, [[space]] to check a host with all its OSDs, and `onLoad`. The focused row stays rendered wherever the tree is scrolled, so [[tab]] always reaches it, and a screen reader announces each row’s level and position.',
      items: [],
      live: { component: TreeVirtual, source: treeVirtualSource },
    },
  ],
};
