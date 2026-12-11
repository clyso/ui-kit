import { CTabs } from '../../src';
import TabsPanels from './live/TabsPanels.vue';
import tabsPanelsSource from './live/TabsPanels.vue?raw';
import TabsPages from './live/TabsPages.vue';
import tabsPagesSource from './live/TabsPages.vue?raw';
import type { ComponentDemo } from '../types';

export const cTabsDemo: ComponentDemo = {
  name: 'CTabs',
  summary:
    'Switches the content below between views of one thing: Servers and Drives of the inventory. Pass `items`; `v-model` is the open tab’s `key`. A tab’s `count` says how much it holds; with `countColor`, that something in it waits on the reader. For a choice that changes a setting, use `CSegmented`.',
  component: CTabs,
  playgroundProps: {
    modelValue: 'all',
    items: [
      { key: 'all', label: 'All', count: 7 },
      { key: 'unread', label: 'Unread', count: 4 },
      { key: 'alerts', label: 'Alerts', count: 2, countColor: 'warning' },
    ],
  },
  examples: [
    {
      title: 'With their content',
      description:
        'Put the open tab’s content in the default slot. The arrow keys move between tabs and open them, [[home]] and [[end]] go to the ends; [[tab]] leaves the row for the content. A disabled tab is shown but skipped. Without the slot, the tabs are only the row, for an app that keeps the tab in the URL and draws the page itself.',
      items: [],
      live: { component: TabsPanels, source: tabsPanelsSource },
    },
    {
      title: 'Counts',
      description:
        '`count: null` while the number loads. `countColor` marks a count above zero as something waiting; at zero nothing waits and nothing shows. A row wider than its box scrolls sideways.',
      items: [
        {
          props: {
            modelValue: 'timeline',
            items: [
              { key: 'timeline', label: 'Timeline' },
              { key: 'issues', label: 'Issues', count: null },
              {
                key: 'alerts',
                label: 'Alerts',
                count: 12,
                countColor: 'warning',
              },
              { key: 'errors', label: 'Errors', count: 0, countColor: 'error' },
              { key: 'spec', label: 'Spec' },
              { key: 'benchmarks', label: 'Benchmarks', count: 5 },
            ],
          },
        },
      ],
    },
    {
      title: 'Tabs that open pages',
      description:
        'Without the default slot the tabs are only the row: the app keeps the open tab in its address and draws the page under it itself, a `RouterView` in an app. Bind `v-model` to the route, and set `activation-mode="manual"`: the arrow keys only move the focus and [[enter]] or [[space]] opens the page, so passing over a tab loads nothing.',
      items: [],
      live: { component: TabsPages, source: tabsPagesSource },
    },
    {
      title: 'A tab that cannot open yet',
      description:
        '`disabled` shows a tab that exists but has nothing to show yet — benchmarks not run — skipped by the arrow keys. Hide a tab the user may never open instead.',
      items: [
        {
          props: {
            modelValue: 'timeline',
            items: [
              { key: 'timeline', label: 'Timeline' },
              { key: 'spec', label: 'Spec' },
              { key: 'benchmarks', label: 'Benchmarks', disabled: true },
            ],
          },
        },
      ],
    },
  ],
};
