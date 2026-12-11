import { CTreeSelect } from '../../src';
import TreeSelectCrush from './live/TreeSelectCrush.vue';
import treeSelectCrushSource from './live/TreeSelectCrush.vue?raw';
import TreeSelectLazy from './live/TreeSelectLazy.vue';
import treeSelectLazySource from './live/TreeSelectLazy.vue?raw';
import TreeSelectReplication from './live/TreeSelectReplication.vue';
import treeSelectReplicationSource from './live/TreeSelectReplication.vue?raw';
import TreeSelectScoped from './live/TreeSelectScoped.vue';
import treeSelectScopedSource from './live/TreeSelectScoped.vue?raw';
import TreeSelectStrict from './live/TreeSelectStrict.vue';
import treeSelectStrictSource from './live/TreeSelectStrict.vue?raw';
import { BUCKETS } from './tree-data';
import { CRUSH } from './tree-select-data';
import type { ComponentDemo } from '../types';
import TreeSelectVirtual from './live/TreeSelectVirtual.vue';
import treeSelectVirtualSource from './live/TreeSelectVirtual.vue?raw';

const BOX = 'display: block; width: 280px';

export const cTreeSelectDemo: ComponentDemo = {
  name: 'CTreeSelect',
  summary:
    'A select whose list is a tree: a bucket or a prefix, a host or an OSD in the CRUSH map. Pass the nodes as `data`, as for `CTree`; `v-model` is the picked key. [[down]] or [[enter]] opens it and puts the focus in the tree: the arrows walk it, [[right]] opens a folder, [[enter]] picks, [[esc]] closes and gives the focus back, [[up]] on the first row goes back to the field. With `filterable` typing narrows the tree; with `multiple` the rows get checkboxes and the picks are tokens.',
  component: CTreeSelect,
  playgroundStyle: 'width: 300px',
  playgroundProps: {
    data: BUCKETS,
    modelValue: 'photos-frankfurt/2026/05/',
    placeholder: 'Choose a prefix',
    ariaLabel: 'Prefix',
  },
  playgroundNames: { data: 'buckets' },
  playgroundModelShape: ({ multiple, modelValue }) => {
    if (multiple && !Array.isArray(modelValue)) {
      return modelValue == null ? [] : [modelValue];
    }

    return !multiple && Array.isArray(modelValue)
      ? (modelValue[0] ?? null)
      : undefined;
  },
  examples: [
    {
      title: 'States',
      description:
        'Empty, picked, an OSD of the CRUSH map with `showPath`, `invalid` for a select outside a field, `readonly` (focusable, not opened), `disabled`, and `loading` while the nodes are on their way. `legacy-archive` is a `disabled` node: shown, not picked.',
      alignTop: true,
      items: [
        {
          props: {
            data: BUCKETS,
            placeholder: 'Choose a prefix',
            ariaLabel: 'Prefix',
          },
          label: 'empty',
          context: { style: BOX },
        },
        {
          props: {
            data: BUCKETS,
            modelValue: 'photos-frankfurt/2026/05/',
            ariaLabel: 'Prefix',
            clearable: true,
          },
          label: 'picked, clearable',
          context: { style: BOX },
        },
        {
          props: {
            data: CRUSH,
            modelValue: 'osd.7',
            ariaLabel: 'OSD',
            showPath: true,
          },
          label: 'showPath',
          context: { style: BOX },
        },
        {
          props: {
            data: BUCKETS,
            placeholder: 'Choose a prefix',
            invalid: true,
            ariaLabel: 'Prefix',
          },
          label: 'invalid',
          context: { style: BOX },
        },
        {
          props: {
            data: BUCKETS,
            modelValue: 'backups-stockholm',
            disabled: true,
            ariaLabel: 'Prefix',
          },
          label: 'disabled',
          context: { style: BOX },
        },
        {
          props: {
            data: BUCKETS,
            modelValue: 'backups-stockholm',
            readonly: true,
            ariaLabel: 'Prefix',
          },
          label: 'readonly',
          context: { style: BOX },
        },
        {
          props: {
            data: [],
            loading: true,
            placeholder: 'Choose a prefix',
            ariaLabel: 'Prefix',
          },
          slotText: { loading: 'Loading the buckets…' },
          label: 'loading, #loading',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Many picks on one line',
      description:
        '`maxTagCount` keeps a `multiple` field to one line, for a filter in a toolbar: the picks past it are a `+N` count, and hovering it names them.',
      items: [
        {
          props: {
            data: BUCKETS,
            modelValue: [
              'photos-frankfurt/2026/05/',
              'photos-frankfurt/thumbs/',
              'backups-stockholm/postgres/',
            ],
            multiple: true,
            maxTagCount: 1,
            clearable: true,
            size: 'sm',
            placeholder: 'Any prefix',
            ariaLabel: 'Prefixes',
          },
          label: 'maxTagCount 1, sm',
          context: { style: 'display: block; width: 260px' },
        },
      ],
    },
    {
      title: 'Sizes',
      description:
        'The select’s sizes: `sm` for a filter in a toolbar, `md` follows the density, `lg` for a prominent field, `touch` where a finger is the input. The tree’s rows keep their own height.',
      items: [
        {
          props: {
            data: BUCKETS,
            modelValue: 'backups-stockholm',
            size: 'sm',
            ariaLabel: 'Prefix',
          },
          label: 'sm · 30',
          context: { style: 'display: block; width: 200px' },
        },
        {
          props: {
            data: BUCKETS,
            modelValue: 'backups-stockholm',
            ariaLabel: 'Prefix',
          },
          label: 'md · 36',
          context: { style: 'display: block; width: 220px' },
        },
        {
          props: {
            data: BUCKETS,
            modelValue: 'backups-stockholm',
            size: 'lg',
            ariaLabel: 'Prefix',
          },
          label: 'lg · 44',
          context: { style: 'display: block; width: 240px' },
        },
        {
          props: {
            data: BUCKETS,
            modelValue: 'backups-stockholm',
            size: 'touch',
            ariaLabel: 'Prefix',
          },
          label: 'touch · 44',
          context: { style: 'display: block; width: 240px' },
        },
      ],
    },
    {
      title: 'Several, with checkboxes',
      description:
        '`multiple`: `v-model` is an array of keys, the tree gets checkboxes and stays open while you pick. [[space]] or [[enter]] checks the focused row, a click on a file checks it, a click on a folder opens it. Checking a folder checks all it holds. `checkStrategy` says what goes into `v-model`: `parent` (the default) keeps a full folder instead of its contents, `child` only what holds nothing, `all` every one. In the field, [[backspace]] takes the last, [[left]] walks into them, naming each to a screen reader.',
      items: [],
      live: {
        component: TreeSelectReplication,
        source: treeSelectReplicationSource,
      },
    },
    {
      title: 'Each box on its own',
      description:
        '`checkStrictly`: with `multiple`, a box is its node’s own. Checking a host leaves its OSDs as they are, checking all its OSDs leaves the host unchecked, and no folder shows a dash. `v-model` lists exactly what is checked, in the order it was picked, so `checkStrategy` does not apply; a token, or [[backspace]], takes that one node out. Here `noout` goes on a host as a group flag or on single OSDs.',
      items: [],
      live: {
        component: TreeSelectStrict,
        source: treeSelectStrictSource,
      },
    },
    {
      title: 'The CRUSH map',
      description:
        '`leafOnly`: only a node that holds nothing can be picked, and [[enter]] on a host opens it. `showPath` puts the racks and the host before the OSD in the field. `filterable`: type `osd.1` and the tree keeps the matches and the folders on the way to them, opened. Inside a `CField` its label names the field and the tree, and its error marks the box.',
      items: [],
      live: { component: TreeSelectCrush, source: treeSelectCrushSource },
    },
    {
      title: 'Loading on opening',
      description:
        '`onLoad`, as on `CTree`: a node with `isLeaf: false` and no `children` is fetched the first time it opens. What came back is kept, so the next opening asks no more, and the filter searches it.',
      items: [],
      live: { component: TreeSelectLazy, source: treeSelectLazySource },
    },
    {
      title: 'In a panel of another theme',
      description:
        'Inside a `CConfigProvider` with `target="self"`, the open list takes that provider’s theme, not the page’s.',
      items: [],
      live: { component: TreeSelectScoped, source: treeSelectScopedSource },
    },
    {
      title: 'Thousands of nodes',
      description:
        '`virtual-scroll` draws only the rows in sight of the open tree, and a few past each edge: here a CRUSH map of 10,006 nodes, five racks of forty hosts with 49 OSDs each, all open. Each row is taken to be as tall as the first ones drawn, which follows the density, so keep a row to one line. The keys, the filter and the checks work over every node, drawn or not: [[end]] goes to the last OSD, and typing `osd.42` then [[enter]] to the first match. With `checkStrategy: "child"` `v-model` lists the OSDs a checked host holds, not the host, and `maxTagCount` keeps them to one line.',
      items: [],
      live: { component: TreeSelectVirtual, source: treeSelectVirtualSource },
    },
  ],
};
