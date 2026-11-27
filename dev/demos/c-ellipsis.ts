import { CEllipsis } from '../../src';
import EllipsisFits from './live/EllipsisFits.vue';
import ellipsisFitsSource from './live/EllipsisFits.vue?raw';
import EllipsisLines from './live/EllipsisLines.vue';
import ellipsisLinesSource from './live/EllipsisLines.vue?raw';
import EllipsisMarkup from './live/EllipsisMarkup.vue';
import ellipsisMarkupSource from './live/EllipsisMarkup.vue?raw';
import EllipsisTail from './live/EllipsisTail.vue';
import ellipsisTailSource from './live/EllipsisTail.vue?raw';
import EllipsisResize from './live/EllipsisResize.vue';
import ellipsisResizeSource from './live/EllipsisResize.vue?raw';
import EllipsisTable from './live/EllipsisTable.vue';
import ellipsisTableSource from './live/EllipsisTable.vue?raw';
import type { ComponentDemo } from '../types';

export const cEllipsisDemo: ComponentDemo = {
  name: 'CEllipsis',
  summary:
    'Text cut to the room it has, at the end or in the middle, one line or a few, with the whole text in a tooltip, but only when it is really cut. `lineClamp` sets how many lines, `tail` cuts in the middle. Cut, it takes a tab stop so the keyboard can read the rest; whole, it is plain text.',
  component: CEllipsis,
  children: 'replication-target-eu-central-ceph-prod-03-archive-2024-q3-photos',
  playgroundStyle: 'width: 240px; max-width: 100%',
  examples: [
    {
      title: 'Cut, or not',
      description:
        'Text that fits is plain text: no tooltip, no tab stop. Cut, it gets both. Hover or Tab to each.',
      items: [],
      live: { component: EllipsisFits, source: ellipsisFitsSource },
    },
    {
      title: 'Lines',
      description:
        '`lineClamp` is how many lines it may take before it is cut: one by default.',
      items: [],
      live: { component: EllipsisLines, source: ellipsisLinesSource },
    },
    {
      title: 'Cut in the middle',
      description:
        '`tail` keeps that many characters at the end in view and cuts before them, so names that differ only at the end (a date, a number, an extension) stay apart. One line of plain text.',
      items: [],
      live: { component: EllipsisTail, source: ellipsisTailSource },
    },
    {
      title: 'Markup, and where the tooltip shows',
      description:
        'The text may carry inline markup; the tooltip shows it whole as plain text. `placement` puts the tooltip anywhere `CTooltip` can: here below.',
      items: [],
      live: { component: EllipsisMarkup, source: ellipsisMarkupSource },
    },
    {
      title: 'Resized',
      description:
        'It takes the width it is given and never pushes its row wider, and cuts again as that width changes: drag the box’s corner. The second one has `lineClamp` 2.',
      items: [],
      live: { component: EllipsisResize, source: ellipsisResizeSource },
    },
    {
      title: 'In a table',
      description:
        'A table gives a column the width of its longest line, so in a cell the text needs a `max-width` of its own to be cut. Inside a link or a button it takes no tab stop: the control already reads it out whole.',
      items: [],
      live: { component: EllipsisTable, source: ellipsisTableSource },
    },
  ],
};
