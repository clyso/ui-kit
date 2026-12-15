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
    'A description list shows facts about one thing as pairs of a label and a value, such as “Owner: Anna Berg”. Use it for read-only details: on a details page, in a card, or in a section of a drawer. Put a `CDescriptionItem` inside for each fact, with the label in its `label` prop and the value in its default slot. `column` sets how many pairs stand in one row; a narrow list automatically shows fewer. `label-placement` puts the labels to the left of the values or above them. `title` adds a heading, and the `#extra` slot holds an action next to it, such as an Edit button.',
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
        'By default, each label stands to the left of its value. Switch between 1, 2 and 3 for `column`. Each pair needs about 260 px, so a narrower list shows fewer columns. The last pair, Description, has `span="all"` and stretches across all columns; switch it to `span 1` to keep it in one column like the others. `type="id"` shows an identifier in the code font. An empty value shows as a dash. With `loading` on the first load, each value shows a skeleton placeholder (press Open again). On a refresh, the pairs stay in place, dimmed under a spinner, so the list keeps its height (press Refresh). `title` adds a heading, and `#extra` holds an action for the list.',
      items: [],
      live: { component: DescriptionBucket, source: descriptionBucketSource },
    },
    {
      title: 'Sizes',
      description:
        '`size` sets the space between the pairs: `sm` for a side panel, `md` by default, and `lg` for a page with a lot of room.',
      items: [],
      live: { component: DescriptionSizes, source: descriptionSizesSource },
    },
    {
      title: 'In a narrow panel',
      description:
        'When the list is narrower than 400 px, the labels move above the values automatically, whatever `label-placement` says. This way, the same list fits a drawer or a phone. Drag the corner of the box to see it switch.',
      items: [],
      live: { component: DescriptionNarrow, source: descriptionNarrowSource },
    },
    {
      title: 'Labels on top',
      description:
        '`label-placement="top"` puts each label above its value, and the pairs form a grid with about 170 px for each pair. Use it for a short summary under a page title, for example the main facts about a cluster. Here, `size="lg"` adds more space for a page with room.',
      items: [],
      live: { component: DescriptionTop, source: descriptionTopSource },
    },
  ],
};
