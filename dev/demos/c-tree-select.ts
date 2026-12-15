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
    'A tree select is a select whose list is a tree: items nested inside other items, such as buckets and their prefixes, or the hosts and OSDs of a CRUSH map. Use it when the user picks one or several items from such a hierarchy; for a flat list, use `CSelect`. Pass the nodes in `data`, in the same shape as for `CTree`; `v-model` holds the key of the picked node. [[down]] or [[enter]] opens the tree and moves the focus into it. There, the arrow keys move through the rows, [[right]] opens a folder (a node that holds other nodes), [[enter]] picks the row, and [[esc]] closes the tree and returns the focus to the field; [[up]] on the first row also returns to the field. With `filterable`, typing narrows the tree. With `multiple`, the rows get checkboxes and the picked nodes show as tokens.',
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
        'The select can be empty or have a picked node. With `showPath`, the field shows the whole path to a picked OSD of the CRUSH map. `invalid` is for a select outside a `CField`. A `readonly` select can take focus but does not open. A `disabled` select is off, and `loading` shows a spinner while the nodes are on their way. In the tree, `legacy-archive` is a `disabled` node: it is shown, but the user cannot pick it.',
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
      title: 'Many picked values on one line',
      description:
        '`maxTagCount` keeps a `multiple` field to one line, which suits a filter in a toolbar. The values past that number are replaced by a `+N` count; pointing at the count lists them.',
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
        'The sizes are the same as those of `CSelect`: `sm` for a filter in a toolbar, `md` (which follows the density), `lg` for a prominent field, and `touch` where the user taps with a finger. The rows of the tree keep their own height.',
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
      title: 'Several values, with checkboxes',
      description:
        'With `multiple`, `v-model` is an array of keys, the tree gets checkboxes, and it stays open while you pick. [[space]] or [[enter]] checks the focused row. A click on a node without children checks it; a click on a folder opens it. Checking a folder checks everything inside it. `checkStrategy` decides what goes into `v-model`: `parent` (the default) puts a fully checked folder in place of its contents, `child` puts only the nodes without children, and `all` puts every checked node. In the field, [[backspace]] removes the last token, and [[left]] moves back into the tokens, which screen readers name one by one.',
      items: [],
      live: {
        component: TreeSelectReplication,
        source: treeSelectReplicationSource,
      },
    },
    {
      title: 'Independent checkboxes',
      description:
        'With `multiple` and `checkStrictly`, each checkbox belongs to its own node only. Checking a host leaves its OSDs as they are, checking all its OSDs leaves the host unchecked, and no folder shows a dash. `v-model` lists exactly the checked nodes, in the order they were picked, so `checkStrategy` does not apply. Removing a token, or pressing [[backspace]], removes only that node. Here the `noout` flag can be set on a whole host or on single OSDs.',
      items: [],
      live: {
        component: TreeSelectStrict,
        source: treeSelectStrictSource,
      },
    },
    {
      title: 'The CRUSH map',
      description:
        'With `leafOnly`, only a node without children can be picked, and [[enter]] on a host opens it. `showPath` shows the rack and the host before the OSD in the field. With `filterable`, type `osd.1`: the tree keeps the matching nodes and opens the folders that lead to them. Inside a `CField`, the field’s label names both the field and the tree, and the field’s error marks the box.',
      items: [],
      live: { component: TreeSelectCrush, source: treeSelectCrushSource },
    },
    {
      title: 'Loading children when a folder opens',
      description:
        '`onLoad` works as on `CTree`: the children of a node with `isLeaf: false` and no `children` are fetched the first time it opens. The answer is kept, so the next opening does not ask again, and the filter searches the loaded nodes too.',
      items: [],
      live: { component: TreeSelectLazy, source: treeSelectLazySource },
    },
    {
      title: 'In a panel with another theme',
      description:
        'Inside a `CConfigProvider` with `target="self"`, the open tree takes that provider’s theme, not the page’s theme.',
      items: [],
      live: { component: TreeSelectScoped, source: treeSelectScopedSource },
    },
    {
      title: 'Thousands of nodes',
      description:
        'With `virtual-scroll`, the open tree draws only the rows in view, plus a few beyond each edge. Here a CRUSH map of 10,006 nodes is fully open: five racks of forty hosts, with 49 OSDs each. The select assumes that every row is as tall as the first ones drawn (this height follows the density), so keep each row to one line. The keys, the filter and the checkboxes work over all the nodes, drawn or not: [[end]] goes to the last OSD, and typing `osd.42` and pressing [[enter]] goes to the first match. With `checkStrategy: "child"`, `v-model` lists the OSDs of a checked host instead of the host, and `maxTagCount` keeps them to one line.',
      items: [],
      live: { component: TreeSelectVirtual, source: treeSelectVirtualSource },
    },
  ],
};
