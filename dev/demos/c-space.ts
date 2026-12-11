import { CSpace } from '../../src';
import SpaceAlign from './live/SpaceAlign.vue';
import spaceAlignSource from './live/SpaceAlign.vue?raw';
import SpaceButtons from './live/SpaceButtons.vue';
import spaceButtonsSource from './live/SpaceButtons.vue?raw';
import SpaceOneLine from './live/SpaceOneLine.vue';
import spaceOneLineSource from './live/SpaceOneLine.vue?raw';
import SpaceScene from './live/SpaceScene.vue';
import SpaceTags from './live/SpaceTags.vue';
import spaceTagsSource from './live/SpaceTags.vue?raw';
import SpaceToolbar from './live/SpaceToolbar.vue';
import spaceToolbarSource from './live/SpaceToolbar.vue?raw';
import type { ComponentDemo } from '../types';

export const cSpaceDemo: ComponentDemo = {
  name: 'CSpace',
  summary:
    'A row of small items that wraps onto the next line when it runs out of room: buttons, tags, a toolbar’s filters. The items are `gap="2"` (8 px) apart by default, as in the kit’s own rows of buttons, and line up on their middles. `justify="space-between"` sets the first at the left and the last at the right; `align="end"` sets a button level with fields labelled above it. Blocks one under another are a `CStack`.',
  component: CSpace,
  scene: SpaceScene,
  playgroundStyle: 'width: 100%',
  slotCode:
    '<CButton variant="solid" icon="add">Add bucket</CButton>\n<CButton icon="upload">Import</CButton>\n…',
  examples: [
    {
      title: 'A row of buttons',
      description:
        'The default: 8 px apart, on their middles, wrapping on a narrow screen instead of scrolling sideways. It stands for `display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center` written by hand, the row the kit’s page header, card and modal draw for their own actions.',
      items: [],
      live: { component: SpaceButtons, source: spaceButtonsSource },
    },
    {
      title: 'Tags',
      description:
        '`gap="1"` (4 px) for tags. In a narrow card they wrap onto as many lines as they need, `gap` apart.',
      items: [],
      live: { component: SpaceTags, source: spaceTagsSource },
    },
    {
      title: 'A toolbar',
      description:
        'The row above a table: the search and the filters in a `CSpace` of their own at the left, the list’s action at the right, split by `justify="space-between"`. On a phone the button wraps under the filters. The toolbar in Building a page is this row.',
      items: [],
      live: { component: SpaceToolbar, source: spaceToolbarSource },
    },
    {
      title: 'Lining up',
      description:
        '`align="baseline"` sets a heading and its note on one line of text, whatever their sizes. `align="end"` sets a button level with the boxes of fields labelled above them, a filter row of a log or a report. The rows sit in a `CStack`, `gap="6"` apart.',
      items: [],
      live: { component: SpaceAlign, source: spaceAlignSource },
    },
    {
      title: 'On one line',
      description:
        '`:wrap="false"` keeps the row on one line however narrow its box: the items shrink as far as they can. Here the object key, a `CEllipsis`, gives way and is cut in the middle, while the tag and the copy button keep their size beside it.',
      items: [],
      live: { component: SpaceOneLine, source: spaceOneLineSource },
    },
  ],
};
