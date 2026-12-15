import { CTabs } from '../../src';
import TabsPanels from './live/TabsPanels.vue';
import tabsPanelsSource from './live/TabsPanels.vue?raw';
import TabsPages from './live/TabsPages.vue';
import tabsPagesSource from './live/TabsPages.vue?raw';
import type { ComponentDemo } from '../types';

export const cTabsDemo: ComponentDemo = {
  name: 'CTabs',
  summary:
    "Tabs are a row of labels that switch the content below them between different views of the same thing, for example the Servers and Drives of an inventory. Only one tab is open at a time. To choose a value that changes a setting, use `CSegmented` instead. Pass the tabs as `items`; `v-model` is the `key` of the open tab. A tab can show a `count` of how many items it holds, and `countColor` turns the count into a coloured badge when something in the tab needs the user's attention.",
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
      title: 'Tabs with content',
      description:
        'Put the content of the open tab in the default slot. The arrow keys move between the tabs and open them, and [[home]] and [[end]] jump to the first and the last tab. [[tab]] moves the focus from the row to the content. The arrow keys skip a disabled tab.',
      items: [],
      live: { component: TabsPanels, source: tabsPanelsSource },
    },
    {
      title: 'Counts',
      description:
        'Set `count: null` while the number is loading; a placeholder keeps its place. With `countColor`, the count becomes a coloured badge, which means something in the tab is waiting for the user. The badge appears only when the count is above zero. When the row is wider than its container, it scrolls sideways.',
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
        'Without the default slot, the component shows only the row of tabs. The app keeps the open tab in the URL and draws the page below the tabs itself, usually with a `RouterView`. Bind `v-model` to the route and set `activation-mode="manual"`. The arrow keys then only move the focus, and [[enter]] or [[space]] opens the page, so moving across the tabs does not load each page.',
      items: [],
      live: { component: TabsPages, source: tabsPagesSource },
    },
    {
      title: 'Disabled tab',
      description:
        'Use `disabled` for a tab that exists but has nothing to show yet, for example benchmarks that have not been run. The tab is visible, but it cannot be opened, and the arrow keys skip it. If the user can never open a tab, hide it instead.',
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
