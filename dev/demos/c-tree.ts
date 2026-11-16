import { CTree } from '../../src';
import TreeCheck from './live/TreeCheck.vue';
import treeCheckSource from './live/TreeCheck.vue?raw';
import TreeLazy from './live/TreeLazy.vue';
import treeLazySource from './live/TreeLazy.vue?raw';
import TreeScene from './live/TreeScene.vue';
import { BUCKETS } from './tree-data';
import type { ComponentDemo } from '../types';

export const cTreeDemo: ComponentDemo = {
  name: 'CTree',
  summary:
    'Things inside things: buckets and their prefixes, IAM groups, config files. As Ant’s `Tree`, naive-ui’s `NTree` and Element’s `el-tree`: `data` is the nodes, `v-model:expandedKeys` the open folders, `v-model:selectedKey` the chosen row, `checkable` adds checkboxes and `onLoad` fetches a folder when it first opens.',
  component: CTree,
  scene: TreeScene,
  playgroundProps: {
    label: 'Buckets',
    data: BUCKETS,
    selectedKey: 'photos-frankfurt/2026/05/',
    defaultExpandAll: true,
  },
  playgroundNames: { data: 'buckets' },
  propOptions: {
    selectedKey: [
      'photos-frankfurt/2026/05/',
      'photos-frankfurt/thumbs/',
      'backups-stockholm',
    ],
  },
  examples: [
    {
      title: 'Loading on opening',
      description:
        'A node with `isLeaf: false` and no `children` is a folder whose contents `onLoad` fetches the first time it opens; a spinner stands in for its chevron meanwhile. A rejected promise leaves the folder shut, to be opened again: here `quarantine/` fails once. An empty folder opens to nothing.',
      items: [],
      live: { component: TreeLazy, source: treeLazySource },
    },
    {
      title: 'Checkboxes',
      description:
        '`checkable` puts a checkbox on every row. Checking a folder checks all it holds; a folder with part of it checked shows a dash, and a fully checked one is listed in `v-model:checkedKeys` too. [[space]] checks the focused row. With `:selectable="false"` a click only opens and closes.',
      items: [],
      live: { component: TreeCheck, source: treeCheckSource },
    },
  ],
};
