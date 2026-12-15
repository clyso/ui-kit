import { CDashboard } from '../../src';
import DashboardScene from './live/DashboardScene.vue';
import DashboardCluster from './live/DashboardCluster.vue';
import dashboardClusterSource from './live/DashboardCluster.vue?raw';
import DashboardStatic from './live/DashboardStatic.vue';
import dashboardStaticSource from './live/DashboardStatic.vue?raw';
import DashboardEditing from './live/DashboardEditing.vue';
import dashboardEditingSource from './live/DashboardEditing.vue?raw';
import DashboardLimits from './live/DashboardLimits.vue';
import dashboardLimitsSource from './live/DashboardLimits.vue?raw';
import DashboardPinned from './live/DashboardPinned.vue';
import dashboardPinnedSource from './live/DashboardPinned.vue?raw';
import DashboardColumns from './live/DashboardColumns.vue';
import dashboardColumnsSource from './live/DashboardColumns.vue?raw';
import DashboardNarrow from './live/DashboardNarrow.vue';
import dashboardNarrowSource from './live/DashboardNarrow.vue?raw';
import DashboardEmpty from './live/DashboardEmpty.vue';
import dashboardEmptySource from './live/DashboardEmpty.vue?raw';
import DashboardWidgets from './live/DashboardWidgets.vue';
import dashboardWidgetsSource from './live/DashboardWidgets.vue?raw';
import type { ComponentDemo } from '../types';

export const cDashboardDemo: ComponentDemo = {
  name: 'CDashboard',
  summary:
    'A dashboard is a page of blocks laid out on a grid of columns, such as the overview of a cluster or a team’s board. Use it for an overview page made of cards, especially one that users arrange for themselves. Bind the layout, a list of `{ key, x, y, w, h }` items, with `v-model:layout`, and save it each time it comes back. Put the content of each block, a `CCard` or a `CStatCard`, in a slot named after the block’s key, such as `#item-throughput`. With `editable`, the user drags a block by the grip at the top right of its card to move it, and drags its bottom right corner to resize it; the other blocks make room. On the keyboard, the arrow keys on a block’s grip move the block, and [[shift]] with the arrow keys resizes it. When the dashboard is narrower than 640 px, the blocks stand in one column.',
  component: CDashboard,
  scene: DashboardScene,
  playgroundStyle: 'width: 100%',
  playgroundProps: {
    layout: [
      { key: 'used', x: 0, y: 0, w: 3, h: 3 },
      { key: 'objects', x: 3, y: 0, w: 3, h: 3 },
      { key: 'pools', x: 6, y: 0, w: 6, h: 3 },
      { key: 'throughput', x: 0, y: 3, w: 12, h: 6 },
    ],
    editable: true,
  },
  playgroundNames: { layout: 'layout' },
  playgroundModels: ['layout'],
  slotCode:
    '<template #item-used>\n  <CStatCard label="Raw capacity used" :value="64.1" unit="%" />\n</template>\n<template #item-throughput>\n  <CCard title="Throughput">\n    <CLineChart :series="throughput" :x-labels="hours" />\n  </CCard>\n</template>',
  examples: [
    {
      title: 'A cluster’s overview',
      description:
        'Press Edit layout, then drag a block by the grip at the top right of its card to a new place. The other blocks make room, a block dropped on another trades places with it, and a dashed frame shows where the block will land; [[esc]] during the drag puts it back. Drag the bottom right corner of a block to resize it. A `CLineChart` with `fill` grows and shrinks with its block. On the keyboard, press [[tab]] to reach a block’s grip: the arrow keys move the block, [[shift]] with the arrow keys resizes it, and a screen reader announces the new place. The new layout comes back through `v-model:layout` when a block is dropped. This demo saves it in the browser, so it is still there after a reload. Reset layout brings back the original layout.',
      items: [],
      live: { component: DashboardCluster, source: dashboardClusterSource },
    },
    {
      title: 'Widgets the user picks',
      description:
        'The user builds the dashboard from a list of widgets. Add widget lists those not on it yet; while Edit layout is on, a × in each card’s head removes the block. The dashboard keeps no list of widgets: adding one adds an item to the layout, with `y: Infinity` so it goes to the bottom, and removing one takes its item out. The same `v-model:layout` tells the app which widgets are on and where, so saving it is enough. This demo saves it in the browser: rearrange the widgets, reload the page, and they are where you left them. One `#item` slot draws every block, finding its widget by `item.key`.',
      items: [],
      live: { component: DashboardWidgets, source: dashboardWidgetsSource },
    },
    {
      title: 'A fixed layout',
      description:
        'Without `editable`, the blocks stay where the layout puts them; use this for a page that is laid out once. Blocks that look alike can share the `#item` slot: it receives each block’s `item` and finds the block’s content by `item.key`. A block that has a slot of its own (`#item-<key>`) uses that slot instead.',
      items: [],
      live: { component: DashboardStatic, source: dashboardStaticSource },
    },
    {
      title: 'Editing and the returned layout',
      description:
        'Turn Edit layout on and off. While it is on, each card shows a grip at its top right, and each block shows a resize corner. Only the grip drags the block: the rest of the card, its buttons included, works as usual. The code under the dashboard shows what `v-model:layout` returns. It changes when a block is dropped, or moved or resized with a key, never during a drag. Blocks always move up as far as they can and never overlap. If the layout you pass in breaks these rules, the dashboard draws it tidied and returns the tidied list after the user’s next change.',
      items: [],
      live: { component: DashboardEditing, source: dashboardEditingSource },
    },
    {
      title: 'Size limits',
      description:
        'Set `minW`, `maxW`, `minH` and `maxH` on an item to limit its size, in columns and rows. The limits hold however the block is resized: by its corner, or with [[shift]] and the arrow keys. A block whose `min` and `max` are equal can be moved but not resized, and it shows no resize corner. Without limits, a block can have any size from 1 column by 1 row up to the whole width, and any height.',
      items: [],
      live: { component: DashboardLimits, source: dashboardLimitsSource },
    },
    {
      title: 'Pinned blocks',
      description:
        '`static: true` pins a block, such as a line about the cluster’s health that must stay on top. A pinned block stays where `x` and `y` put it, even with empty rows above it, and has no grip and no resize corner. The other blocks go around it: one dragged onto it lands under it, and they never trade places.',
      items: [],
      live: { component: DashboardPinned, source: dashboardPinnedSource },
    },
    {
      title: 'Columns',
      description:
        '`column` sets the number of columns in the grid: 12 by default, or fewer for a dashboard of a few large blocks. A block wider than the grid is drawn as wide as the grid, and a block that reaches past the right edge is moved inside it.',
      items: [],
      live: { component: DashboardColumns, source: dashboardColumnsSource },
    },
    {
      title: 'In one column',
      description:
        'When the dashboard is narrower than 640 px, the blocks stand one under another in reading order (top to bottom, then left to right), and each block is as tall as its content. The blocks cannot be arranged there, even with `editable`. The grips and resize corners come back when the dashboard is wide enough again.',
      items: [],
      live: { component: DashboardNarrow, source: dashboardNarrowSource },
    },
    {
      title: 'Empty',
      description:
        'When there are no blocks, the dashboard shows a small `CResult`. Its title is `empty-text`, or the locale’s text when that is not set. Where the user can add blocks, put your own result in the `#empty` slot, with a button that adds one. A new block with `y: Infinity` goes to the bottom and then moves up until it meets another block.',
      items: [],
      live: { component: DashboardEmpty, source: dashboardEmptySource },
    },
  ],
};
