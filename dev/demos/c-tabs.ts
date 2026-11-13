import { CTabs } from '../../src';
import TabsPanels from './live/TabsPanels.vue';
import tabsPanelsSource from './live/TabsPanels.vue?raw';
import type { ComponentDemo } from '../types';

export const cTabsDemo: ComponentDemo = {
  name: 'CTabs',
  summary:
    'Switches the content below between views of one thing: Servers and Drives of the inventory. The open tab carries the accent rule. A count beside a label says how much a tab holds; an amber badge, that something in it waits on the reader.',
  component: CTabs,
  playgroundProps: {
    modelValue: 'all',
    tabs: [
      { key: 'all', label: 'All', count: 7 },
      { key: 'unread', label: 'Unread', count: 4 },
      { key: 'alerts', label: 'Alerts', count: 2, alert: true },
    ],
  },
  examples: [
    {
      title: 'With their content',
      description:
        'The default slot is the open tab’s content: it fades out and the next one in, and it is the tab panel a screen reader moves to. The arrow keys move between tabs and open them, [[home]] and [[end]] go to the ends; [[tab]] leaves the row for the content. A disabled tab is shown but skipped. Without the slot, the tabs are only the row, for an app that keeps the tab in the URL and draws the page itself.',
      items: [],
      live: { component: TabsPanels, source: tabsPanelsSource },
    },
    {
      title: 'Counts',
      description:
        '`count: null` keeps the count’s room while it loads, so the label does not move when the number comes. `alert` turns a count above zero into the amber badge. A row wider than its box scrolls sideways, with no scrollbar, and keeps the open tab in view.',
      items: [
        {
          props: {
            modelValue: 'timeline',
            tabs: [
              { key: 'timeline', label: 'Timeline' },
              { key: 'issues', label: 'Issues', count: null },
              { key: 'alerts', label: 'Alerts', count: 12, alert: true },
              { key: 'spec', label: 'Spec' },
              { key: 'benchmarks', label: 'Benchmarks', count: 5 },
            ],
          },
        },
      ],
    },
  ],
};
