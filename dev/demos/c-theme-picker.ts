import { CThemePicker } from '../../src';
import PickersInHeader from './live/PickersInHeader.vue';
import pickersInHeaderSource from './live/PickersInHeader.vue?raw';
import type { ComponentDemo } from '../types';

export const cThemePickerDemo: ComponentDemo = {
  name: 'CThemePicker',
  summary:
    'The theme button of a header: its icon shows the theme that is on, and it opens a menu of the three. Left unbound it changes the page’s theme and remembers it; bind `v-model` to keep the choice yourself.',
  component: CThemePicker,
  examples: [
    {
      title: 'In a header',
      description:
        'Put it at the header’s end, beside its other icon buttons; `CDensityPicker` next to it where the app lets people change the density. Choosing changes the whole page here.',
      items: [],
      live: { component: PickersInHeader, source: pickersInHeaderSource },
    },
  ],
};
