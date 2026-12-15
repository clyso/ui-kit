import { CPopover, POPOVER_PLACEMENTS } from '../../src';
import PopoverDisplay from './live/PopoverDisplay.vue';
import popoverDisplaySource from './live/PopoverDisplay.vue?raw';
import PopoverFocus from './live/PopoverFocus.vue';
import popoverFocusSource from './live/PopoverFocus.vue?raw';
import PopoverManual from './live/PopoverManual.vue';
import popoverManualSource from './live/PopoverManual.vue?raw';
import PopoverPlacements from './live/PopoverPlacements.vue';
import popoverPlacementsSource from './live/PopoverPlacements.vue?raw';
import PopoverScene from './live/PopoverScene.vue';
import PopoverTitle from './live/PopoverTitle.vue';
import popoverTitleSource from './live/PopoverTitle.vue?raw';
import PopoverPeople from './live/PopoverPeople.vue';
import popoverPeopleSource from './live/PopoverPeople.vue?raw';
import type { ComponentDemo } from '../types';

export const cPopoverDemo: ComponentDemo = {
  name: 'CPopover',
  summary:
    'A popover is a floating panel that opens next to a button and holds a few controls: settings for a view, a search, a short list. Put the trigger in the default slot and the panel’s content in the `#content` slot. `trigger` sets what opens it (a click, hover or focus), and `placement` sets the side it opens on. A click outside, [[esc]], or [[tab]] past the last control closes it, and the focus goes back to the trigger. For a menu of commands, use a `CDropdown`; for a text label on hover, use a `CTooltip`.',
  component: CPopover,
  propOptions: {
    placement: POPOVER_PLACEMENTS,
    trigger: ['click', 'hover', 'focus', 'manual'],
  },
  scene: PopoverScene,
  slotCode:
    '<CButton>Details</CButton>\n<template #content>\n  Replicates every bucket to Backup in Stockholm.\n</template>',
  children: 'Replicates every bucket to Backup in Stockholm.',
  examples: [
    {
      title: 'Placement',
      description:
        '`placement` has twelve positions: a side and, along it, the start, the middle or the end of the trigger. The default is above the middle. `showArrow` (on by default) points an arrow at the trigger. If there is no room, the panel turns to the other side (`flip`). `offset` sets the gap between the trigger and the panel.',
      items: [],
      live: { component: PopoverPlacements, source: popoverPlacementsSource },
    },
    {
      title: 'Title and footer',
      description:
        '`title` (or the `#header` slot) puts a heading at the top of the panel and gives the panel its name. The `#footer` slot holds the panel’s actions; its `close` function closes the panel.',
      items: [],
      live: { component: PopoverTitle, source: popoverTitleSource },
    },
    {
      title: 'On focus',
      description:
        '`trigger="focus"` shows the panel while the trigger has the focus, for example the rules of a field while the user types in it. When the focus moves into the panel, the panel stays open.',
      items: [],
      live: { component: PopoverFocus, source: popoverFocusSource },
    },
    {
      title: 'Opened by the app',
      description:
        'With `trigger="manual"`, only `v-model:show` opens and closes the panel; the trigger only marks where it appears.',
      items: [],
      live: { component: PopoverManual, source: popoverManualSource },
    },
    {
      title: 'Settings for a view',
      description:
        'Use `placement="bottom-start"` under a toolbar button. A click opens and closes it. When it is opened from the keyboard, the focus moves into the panel, and [[tab]] past its last control returns to the trigger. `width` sets a fixed width for the panel.',
      items: [],
      live: { component: PopoverDisplay, source: popoverDisplaySource },
    },
    {
      title: 'On hover',
      description:
        'Use `trigger="hover"` for information the user only looks at. The panel stays open while the pointer is on the trigger or on the panel. It also opens on a click, for keyboard users.',
      items: [],
      live: { component: PopoverPeople, source: popoverPeopleSource },
    },
  ],
};
