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
    'Ellipsis shortens text that does not fit into its space and ends it with “…”. Use it for long names, paths and descriptions in narrow places such as table cells, cards and menus. When the text is really cut, the full text shows in a tooltip on hover, and the text can be reached with the keyboard so that keyboard users can read it too. When the text fits, it is plain text with no tooltip. Put the text in the default slot. `lineClamp` sets how many lines the text may take, and `tail` cuts it in the middle instead of at the end.',
  component: CEllipsis,
  children: 'replication-target-eu-central-ceph-prod-03-archive-2024-q3-photos',
  playgroundStyle: 'width: 240px; max-width: 100%',
  examples: [
    {
      title: 'Cut or not',
      description:
        'Text that fits is plain text, with no tooltip and no keyboard stop. Text that is cut gets both. Hover each one, or move to it with [[tab]].',
      items: [],
      live: { component: EllipsisFits, source: ellipsisFitsSource },
    },
    {
      title: 'Lines',
      description:
        '`lineClamp` sets how many lines the text may take before it is cut. The default is one line.',
      items: [],
      live: { component: EllipsisLines, source: ellipsisLinesSource },
    },
    {
      title: 'Cut in the middle',
      description:
        '`tail` keeps this number of characters at the end visible and cuts the text before them. This way, names that differ only at the end, such as by a date, a number or a file extension, can still be told apart. It works only for one line of plain text.',
      items: [],
      live: { component: EllipsisTail, source: ellipsisTailSource },
    },
    {
      title: 'Markup, and where the tooltip shows',
      description:
        'The text can contain inline markup, such as bold or code. The tooltip shows the full text as plain text. `placement` sets where the tooltip appears, with the same values as in `CTooltip`; here it is below the text.',
      items: [],
      live: { component: EllipsisMarkup, source: ellipsisMarkupSource },
    },
    {
      title: 'When the width changes',
      description:
        'The text takes the width it is given and never makes its row wider. When the width changes, the text is cut again. Drag the corner of the box to try it. The second text has `lineClamp` set to 2.',
      items: [],
      live: { component: EllipsisResize, source: ellipsisResizeSource },
    },
    {
      title: 'In a table',
      description:
        'A table makes each column as wide as its longest text, so text in a cell is cut only when you give it a `max-width`. Inside a link or a button, the text gets no keyboard stop of its own, because the link or button already gives screen readers the full text.',
      items: [],
      live: { component: EllipsisTable, source: ellipsisTableSource },
    },
  ],
};
