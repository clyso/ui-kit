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
import SearchListSwitcher from './live/SearchListSwitcher.vue';
import searchListSwitcherSource from './live/SearchListSwitcher.vue?raw';
import type { ComponentDemo } from '../types';

export const cPopoverDemo: ComponentDemo = {
  name: 'CPopover',
  summary:
    'A panel that opens from a trigger and holds anything built from the kit: a few settings, a search, a short list. It sits in the dropdown’s frame. The trigger is the app’s own element, given the ARIA. A click outside, [[esc]] or [[tab]] past the end closes it; the focus goes back to the trigger. A menu of commands is a `CDropdown`; a label on hover is a `CTooltip`.',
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
        'Twelve places, as naive, Ant and Element have: a side, and along it the trigger’s start, middle or end. Above the middle by default. The arrow points at the trigger (`showArrow`, on by default) and follows it when the panel shifts to stay in the window; with no room it turns to the other side (`flip`). `offset` sets the gap.',
      items: [],
      live: { component: PopoverPlacements, source: popoverPlacementsSource },
    },
    {
      title: 'Title and footer',
      description:
        '`title` (or `#header`) puts a heading over a line and names the panel; `#footer` holds its own actions under a line, with `close`.',
      items: [],
      live: { component: PopoverTitle, source: popoverTitleSource },
    },
    {
      title: 'On focus',
      description:
        '`trigger="focus"` shows it while the trigger has the focus: the rules of a field while it is typed in. Focus moving into the panel keeps it open.',
      items: [],
      live: { component: PopoverFocus, source: popoverFocusSource },
    },
    {
      title: 'Opened by the app',
      description:
        '`trigger="manual"` leaves it to `v-model:show`: the trigger only anchors it.',
      items: [],
      live: { component: PopoverManual, source: popoverManualSource },
    },
    {
      title: 'Settings for a view',
      description:
        '`placement="bottom-start"` under a toolbar button. Click toggles it. Opened from the keyboard, the focus goes into the panel; [[tab]] past its last control comes back to the trigger. `width` fixes the panel’s width.',
      items: [],
      live: { component: PopoverDisplay, source: popoverDisplaySource },
    },
    {
      title: 'A switcher with search',
      description:
        '`flush` and no arrow, as a select’s list: a `CSearchList` runs to the panel’s edges; its `autofocus` puts the caret in the field. The content slot’s `close` closes the popover and gives the focus back to the trigger when a row is picked.',
      items: [],
      live: { component: SearchListSwitcher, source: searchListSwitcherSource },
    },
    {
      title: 'On hover',
      description:
        '`trigger="hover"` for a look that asks nothing. It stays open while the pointer is on the trigger or the panel, and opens on a click too, for the keyboard.',
      items: [],
      live: { component: PopoverPeople, source: popoverPeopleSource },
    },
  ],
};
