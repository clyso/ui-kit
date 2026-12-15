import { CSplitter } from '../../src';
import SplitterScene from './live/SplitterScene.vue';
import SplitterEditor from './live/SplitterEditor.vue';
import splitterEditorSource from './live/SplitterEditor.vue?raw';
import SplitterHorizontal from './live/SplitterHorizontal.vue';
import splitterHorizontalSource from './live/SplitterHorizontal.vue?raw';
import SplitterVertical from './live/SplitterVertical.vue';
import splitterVerticalSource from './live/SplitterVertical.vue?raw';
import SplitterNested from './live/SplitterNested.vue';
import splitterNestedSource from './live/SplitterNested.vue?raw';
import SplitterBounds from './live/SplitterBounds.vue';
import splitterBoundsSource from './live/SplitterBounds.vue?raw';
import SplitterCollapsible from './live/SplitterCollapsible.vue';
import splitterCollapsibleSource from './live/SplitterCollapsible.vue?raw';
import SplitterUnits from './live/SplitterUnits.vue';
import splitterUnitsSource from './live/SplitterUnits.vue?raw';
import SplitterFixed from './live/SplitterFixed.vue';
import splitterFixedSource from './live/SplitterFixed.vue?raw';
import type { ComponentDemo } from '../types';

export const cSplitterDemo: ComponentDemo = {
  name: 'CSplitter',
  summary:
    'A splitter divides an area into panels, side by side or one above the other, with a bar between each two panels that the user drags to resize them. Use it when the user should decide how much room each part gets: an editor with a file tree, a canvas and code, or a list next to the details of the selected item. For the app’s side menu use `CSidebar`, and for a panel that only opens and closes use `CDrawer`. Put `CSplitterPanel` components inside a `CSplitter`. The splitter fills the box it is in, so give that box a height. Set each panel’s size with `v-model:size`, in pixels or percent; `min` and `max` limit it, and `collapsible` lets the panel fold away. The bars also move with the keyboard.',
  component: CSplitter,
  scene: SplitterScene,
  slotCode:
    '<CSplitterPanel size="30%" :min="120" collapsible>…</CSplitterPanel>\n<CSplitterPanel :min="120" collapsible>…</CSplitterPanel>\n<CSplitterPanel size="25%" :min="120" collapsible>…</CSplitterPanel>',
  parts: ['CSplitterPanel'],
  examples: [
    {
      title: 'An editor',
      description:
        'A full editor layout with three panels. The left panel lists resources, the middle one is the canvas, and the right one holds a vertical splitter with an outline above the JSON. The side panels are `collapsible` and limited by `min` and `max`. The middle panel has no `size`, so it takes the remaining room. Drag a bar, or focus it with [[tab]] and move it with the arrow keys, [[home]] and [[end]]. [[enter]] folds the side panel and opens it again.',
      items: [],
      live: { component: SplitterEditor, source: splitterEditorSource },
    },
    {
      title: 'Side by side',
      description:
        'Two panels side by side, the default `direction`. Bind `v-model:size` to keep the size the user drags to; it comes back in the unit you gave, here percent. When the user lets go of the bar, `resize-end` gives every panel’s size in pixels, so save the sizes there. Double-click the bar to put both panels back to their starting sizes.',
      items: [],
      live: { component: SplitterHorizontal, source: splitterHorizontalSource },
    },
    {
      title: 'One above the other',
      description:
        'Set `direction="vertical"` to put the panels one above the other, here a query above its results. The bar moves with [[up]] and [[down]].',
      items: [],
      live: { component: SplitterVertical, source: splitterVerticalSource },
    },
    {
      title: 'Nested',
      description:
        'Put a splitter inside a panel to split that panel again; the inner splitter fills it. Here a vertical splitter sits in the right panel of a horizontal one. Each bar resizes only the two panels next to it.',
      items: [],
      live: { component: SplitterNested, source: splitterNestedSource },
    },
    {
      title: 'Smallest and largest sizes',
      description:
        '`min` and `max` limit a panel’s size, in pixels or percent. A bar stops when either panel next to it reaches its limit. [[home]] and [[end]] take the panel before the bar to its `min` and its `max`.',
      items: [],
      live: { component: SplitterBounds, source: splitterBoundsSource },
    },
    {
      title: 'Panels that fold',
      description:
        'A `collapsible` panel can fold away completely. Here every panel is `collapsible`, the middle one too, so a bar has an arrow on each side of its line: the left one folds the panel on the left, the right one the panel on the right. A panel folds with the arrow button on the bar beside it (the button shows when the pointer is over the bar), with [[enter]] on the focused bar, or when the bar is dragged past half of the panel’s `min`. The same button or [[enter]] opens it again at the size it had before. While the panel is folded, the button stays visible and the panel’s `size` is 0. The `collapse` event tells which bar moved and in which direction.',
      items: [],
      live: {
        component: SplitterCollapsible,
        source: splitterCollapsibleSource,
      },
    },
    {
      title: 'Pixels and percent',
      description:
        'A panel sized in pixels keeps its size when the splitter grows or shrinks. A panel sized in percent keeps its share of the splitter. A panel without a size takes the room that is left. Change the frame’s width to see the difference.',
      items: [],
      live: { component: SplitterUnits, source: splitterUnitsSource },
    },
    {
      title: 'A panel that keeps its size',
      description:
        'Set `:resizable="false"` on a panel to keep its size fixed, here a narrow column of buttons. The bar next to it does not move, while the bar between the other two panels still does.',
      items: [],
      live: { component: SplitterFixed, source: splitterFixedSource },
    },
  ],
};
