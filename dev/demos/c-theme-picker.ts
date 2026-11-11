import { CThemePicker } from '../../src';
import PickersInHeader from './live/PickersInHeader.vue';
import pickersInHeaderSource from './live/PickersInHeader.vue?raw';
import type { ComponentDemo } from '../types';

export const cThemePickerDemo: ComponentDemo = {
  name: 'CThemePicker',
  summary:
    'The theme button of a header: its icon is the theme that is on — a sun, a moon, an eye — and it opens the kit’s dropdown of the three. Left unbound it changes the page’s theme and remembers it; bind `v-model` to keep the choice yourself.',
  component: CThemePicker,
  examples: [
    {
      title: 'In a header',
      description:
        'At the header’s end, beside its other icon buttons; `CDensityPicker` next to it where the app lets people change the density. The menu is the ordinary `CDropdown`: a tick on the theme that is on, the keys and the screen reader as in every menu. Choosing changes the whole page here.',
      items: [],
      live: { component: PickersInHeader, source: pickersInHeaderSource },
    },
  ],
};
