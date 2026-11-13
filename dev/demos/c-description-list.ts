import { CDescriptionList } from '../../src';
import DescriptionListScene from './live/DescriptionListScene.vue';
import DescriptionBucket from './live/DescriptionBucket.vue';
import descriptionBucketSource from './live/DescriptionBucket.vue?raw';
import DescriptionTop from './live/DescriptionTop.vue';
import descriptionTopSource from './live/DescriptionTop.vue?raw';
import type { ComponentDemo } from '../types';

export const cDescriptionListDemo: ComponentDemo = {
  name: 'CDescriptionList',
  summary:
    'Facts about one thing, as label and value: a drawer’s sections, a card, a details page. `CDescriptionList` holds `CDescriptionItem`s, as Ant’s `Descriptions`, naive-ui’s `NDescriptions` and Element’s `el-descriptions` do: `column` pairs in a row, `span` on a pair, `label-placement`, `size`, a `title` with an `#extra` action. Layout only — no card, no border.',
  component: CDescriptionList,
  scene: DescriptionListScene,
  slotCode:
    '<CDescriptionItem label="Bucket">photos-frankfurt</CDescriptionItem>\n<CDescriptionItem label="Owner">Anna Berg</CDescriptionItem>\n…',
  playgroundProps: { title: 'Overview', column: 2 },
  parts: ['CDescriptionItem'],
  examples: [
    {
      title: 'Labels on the left',
      description:
        'Each label in a column of its own, at most 45% of a pair: a long label wraps there, and the values keep one left edge down the list. `column` sets the pairs in a row; the list counts its own width, not the window’s, and takes fewer when a pair would get less than about 320 px — so the same list fits a drawer and a page. Under 400 px the labels go on top. `span="all"` gives a pair the whole row. `kind="id"` sets an identifier in the code font; an empty value is a dash. `loading` puts a skeleton in each value, the labels shown. `title` heads the list as a drawer’s section, `#extra` holds an action on it.',
      items: [],
      live: { component: DescriptionBucket, source: descriptionBucketSource },
    },
    {
      title: 'Labels on top',
      description:
        '`label-placement="top"`: the pairs run across as a grid, label over value, a pair from about 170 px wide; `size="lg"` for a page with room. A summary under a page’s title, a cluster at a glance.',
      items: [],
      live: { component: DescriptionTop, source: descriptionTopSource },
    },
  ],
};
