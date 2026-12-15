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
    'Space is a layout container that places small items in a row with an even space between them. When the row runs out of room, the items wrap onto the next line. Use it for buttons, tags, or the filters of a toolbar. To place blocks one under another, use `CStack` instead. By default the items are `gap="2"` (8 px) apart, as in the kit\'s own rows of buttons, and are centred vertically. `justify="space-between"` puts the first item on the left and the last on the right. `align="end"` lines up a button with the bottom of fields that have labels above them.',
  component: CSpace,
  scene: SpaceScene,
  playgroundStyle: 'width: 100%',
  slotCode:
    '<CButton variant="solid" icon="add">Add bucket</CButton>\n<CButton icon="upload">Import</CButton>\n…',
  examples: [
    {
      title: 'Row of buttons',
      description:
        "By default, the items are 8 px apart and centred vertically. On a narrow screen they wrap onto the next line instead of scrolling sideways. It replaces writing `display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center` by hand. The kit's page header, card and modal use the same row for their own buttons.",
      items: [],
      live: { component: SpaceButtons, source: spaceButtonsSource },
    },
    {
      title: 'Tags',
      description:
        'Use `gap="1"` (4 px) for tags. In a narrow card, they wrap onto as many lines as they need, and the lines are also `gap` apart.',
      items: [],
      live: { component: SpaceTags, source: spaceTagsSource },
    },
    {
      title: 'Toolbar',
      description:
        'This is the row above a table. The search and the filters are in their own `CSpace` on the left, and the button for the list is on the right; `justify="space-between"` pushes them apart. On a phone, the button wraps under the filters. The toolbar in Building a page uses this row.',
      items: [],
      live: { component: SpaceToolbar, source: spaceToolbarSource },
    },
    {
      title: 'Alignment',
      description:
        '`align="baseline"` puts a heading and its note on the same line of text, even when their font sizes differ. `align="end"` lines up a button with the bottom of fields that have labels above them, as in a filter row of a log or a report. The rows here are in a `CStack` with `gap="6"`.',
      items: [],
      live: { component: SpaceAlign, source: spaceAlignSource },
    },
    {
      title: 'Single line without wrapping',
      description:
        '`:wrap="false"` keeps the row on one line, however narrow its container is. The items shrink as far as they can. Here the object key, a `CEllipsis`, shrinks and is cut in the middle, while the tag and the copy button beside it keep their size.',
      items: [],
      live: { component: SpaceOneLine, source: spaceOneLineSource },
    },
  ],
};
