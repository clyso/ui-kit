import { CPopover } from '../../src';
import PopoverDisplay from './live/PopoverDisplay.vue';
import popoverDisplaySource from './live/PopoverDisplay.vue?raw';
import PopoverScene from './live/PopoverScene.vue';
import PopoverPeople from './live/PopoverPeople.vue';
import popoverPeopleSource from './live/PopoverPeople.vue?raw';
import SearchListSwitcher from './live/SearchListSwitcher.vue';
import searchListSwitcherSource from './live/SearchListSwitcher.vue?raw';
import type { ComponentDemo } from '../types';

export const cPopoverDemo: ComponentDemo = {
  name: 'CPopover',
  summary:
    'A panel that opens from a trigger and holds anything built from the kit: a few settings, a search, a short list. It sits in the dropdown’s frame. The trigger is the app’s own element, given the ARIA. A click outside, Esc or Tab past the end closes it; the focus goes back to the trigger. A menu of commands is a `CDropdown`; a label on hover is a `CTooltip`.',
  component: CPopover,
  scene: PopoverScene,
  slotCode:
    '<CButton>Details</CButton>\n<template #content>\n  Replicates every bucket to Backup in Stockholm.\n</template>',
  children: 'Replicates every bucket to Backup in Stockholm.',
  examples: [
    {
      title: 'Settings for a view',
      description:
        'Click toggles it. Opened from the keyboard, the focus goes into the panel; Tab past its last control comes back to the trigger. `width` fixes the panel’s width.',
      items: [],
      live: { component: PopoverDisplay, source: popoverDisplaySource },
    },
    {
      title: 'A switcher with search',
      description:
        '`flush` lets a `CSearchList` run to the panel’s edges; its `autofocus` puts the caret in the field. The content slot’s `close` closes the popover and gives the focus back to the trigger when a row is picked.',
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
