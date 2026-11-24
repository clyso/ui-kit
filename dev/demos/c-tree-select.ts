import { CTreeSelect } from '../../src';
import TreeSelectCrush from './live/TreeSelectCrush.vue';
import treeSelectCrushSource from './live/TreeSelectCrush.vue?raw';
import TreeSelectLazy from './live/TreeSelectLazy.vue';
import treeSelectLazySource from './live/TreeSelectLazy.vue?raw';
import TreeSelectReplication from './live/TreeSelectReplication.vue';
import treeSelectReplicationSource from './live/TreeSelectReplication.vue?raw';
import TreeSelectScoped from './live/TreeSelectScoped.vue';
import treeSelectScopedSource from './live/TreeSelectScoped.vue?raw';
import { BUCKETS } from './tree-data';
import { CRUSH } from './tree-select-data';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 280px';

export const cTreeSelectDemo: ComponentDemo = {
  name: 'CTreeSelect',
  summary:
    'A select whose list is a tree: a bucket or a prefix, a host or an OSD in the CRUSH map. The field is the select’s box, token for token, and the panel the dropdown’s frame with a `CTree` inside. [[down]] or [[enter]] opens it and puts the focus in the tree: the arrows walk it, [[right]] opens a folder, [[enter]] picks, [[esc]] closes and gives the focus back, [[up]] on the first row goes back to the field. With `filterable` typing narrows the tree; with `multiple` the rows get checkboxes and the picks are tokens.',
  component: CTreeSelect,
  playgroundStyle: 'width: 300px',
  playgroundProps: {
    data: BUCKETS,
    modelValue: 'photos-frankfurt/2026/05/',
    placeholder: 'Choose a prefix',
    label: 'Prefix',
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
            label: 'Prefix',
          },
          label: 'empty',
          context: { style: BOX },
        },
        {
          props: {
            data: BUCKETS,
            modelValue: 'photos-frankfurt/2026/05/',
            label: 'Prefix',
            clearable: true,
          },
          label: 'picked, clearable',
          context: { style: BOX },
        },
        {
          props: {
            data: CRUSH,
            modelValue: 'osd.7',
            label: 'OSD',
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
            label: 'Prefix',
          },
          label: 'invalid',
          context: { style: BOX },
        },
        {
          props: {
            data: BUCKETS,
            modelValue: 'backups-stockholm',
            disabled: true,
            label: 'Prefix',
          },
          label: 'disabled',
          context: { style: BOX },
        },
        {
          props: {
            data: BUCKETS,
            modelValue: 'backups-stockholm',
            readonly: true,
            label: 'Prefix',
          },
          label: 'readonly',
          context: { style: BOX },
        },
        {
          props: {
            data: [],
            loading: true,
            placeholder: 'Choose a prefix',
            label: 'Prefix',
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
            label: 'Prefixes',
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
            label: 'Prefix',
          },
          label: 'sm · 30',
          context: { style: 'display: block; width: 200px' },
        },
        {
          props: {
            data: BUCKETS,
            modelValue: 'backups-stockholm',
            label: 'Prefix',
          },
          label: 'md · 36',
          context: { style: 'display: block; width: 220px' },
        },
        {
          props: {
            data: BUCKETS,
            modelValue: 'backups-stockholm',
            size: 'lg',
            label: 'Prefix',
          },
          label: 'lg · 44',
          context: { style: 'display: block; width: 240px' },
        },
      ],
    },
    {
      title: 'Several, with checkboxes',
      description:
        '`multiple`: `v-model` is an array of keys, the tree gets checkboxes and stays open while you pick. [[space]] or [[enter]] checks the focused row, a click on a file checks it, a click on a folder opens it. Checking a folder checks all it holds. `checkStrategy` says what goes into `v-model`: `parent` (the default) keeps a full folder instead of its contents, `child` only what holds nothing, `all` every one. In the field, the tokens are the multiple select’s: [[backspace]] takes the last, [[left]] walks into them.',
      items: [],
      live: {
        component: TreeSelectReplication,
        source: treeSelectReplicationSource,
      },
    },
    {
      title: 'The CRUSH map',
      description:
        '`leafOnly`: only a node that holds nothing can be picked, and [[enter]] on a host opens it. `showPath` puts the racks and the host before the OSD in the field. `filterable`: type `osd.1` and the tree keeps the matches and the folders on the way to them, opened, the match in bold. Inside a `CField` its label names the field and the tree, and its error reddens the box.',
      items: [],
      live: { component: TreeSelectCrush, source: treeSelectCrushSource },
    },
    {
      title: 'Loading on opening',
      description:
        'As the tree’s `onLoad`: a node with `isLeaf: false` and no `children` is fetched the first time it opens, a spinner in its chevron’s place. The select keeps what came back, so the next opening asks no more, and the filter searches it.',
      items: [],
      live: { component: TreeSelectLazy, source: treeSelectLazySource },
    },
    {
      title: 'In a panel of another theme',
      description:
        'The panel opens on the overlay layer of the nearest scoped `CConfigProvider`, so it takes the panel’s theme, not the page’s.',
      items: [],
      live: { component: TreeSelectScoped, source: treeSelectScopedSource },
    },
  ],
};
