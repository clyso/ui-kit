import { CDescriptionList } from '../../src';
import DescriptionListScene from './live/DescriptionListScene.vue';
import DescriptionBucket from './live/DescriptionBucket.vue';
import descriptionBucketSource from './live/DescriptionBucket.vue?raw';
import DescriptionNarrow from './live/DescriptionNarrow.vue';
import descriptionNarrowSource from './live/DescriptionNarrow.vue?raw';
import DescriptionSizes from './live/DescriptionSizes.vue';
import descriptionSizesSource from './live/DescriptionSizes.vue?raw';
import DescriptionTop from './live/DescriptionTop.vue';
import descriptionTopSource from './live/DescriptionTop.vue?raw';
import type { ComponentDemo } from '../types';

export const cDescriptionListDemo: ComponentDemo = {
  name: 'CDescriptionList',
  summary:
    'Facts about one thing, as label and value: a drawer’s sections, a card, a details page. Put `CDescriptionItem`s inside, each with a `label` and its value. `column` sets how many pairs stand in a row (fewer when the list is narrow), `span` widens one pair, `label-placement` puts labels on the left or on top, `title` and `#extra` head the list.',
  component: CDescriptionList,
  scene: DescriptionListScene,
  playgroundStyle: 'width: 100%',
  slotCode:
    '<CDescriptionItem label="Bucket">photos-frankfurt</CDescriptionItem>\n<CDescriptionItem label="Owner">Anna Berg</CDescriptionItem>\n…',
  playgroundProps: { title: 'Overview', column: 2 },
  parts: ['CDescriptionItem'],
  examples: [
    {
      title: 'Labels on the left',
      description:
        'Labels in a column of their own, the values on one left edge. Switch between 1, 2 and 3 columns: a pair needs about 260 px, so a narrower list takes fewer. The last pair, Description, has `span="all"` and runs across every column; switch it to `span 1` to keep it in one column like the rest. `kind="id"` sets an identifier in the code font; an empty value is a dash. `loading` puts a skeleton in each value. `title` heads the list, `#extra` holds an action on it.',
      items: [],
      live: { component: DescriptionBucket, source: descriptionBucketSource },
    },
    {
      title: 'Sizes',
      description:
        '`size` sets the space between pairs: `sm` in a side panel, `md` by default, `lg` on a page with room.',
      items: [],
      live: { component: DescriptionSizes, source: descriptionSizesSource },
    },
    {
      title: 'In a narrow panel',
      description:
        'Under 400 px wide the labels go on top by themselves, whatever `label-placement` says, so the same list fits a drawer or a phone. Drag the corner to see it switch.',
      items: [],
      live: { component: DescriptionNarrow, source: descriptionNarrowSource },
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
