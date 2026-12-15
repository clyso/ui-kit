import { CThemePicker } from '../../src';
import PickersInHeader from './live/PickersInHeader.vue';
import pickersInHeaderSource from './live/PickersInHeader.vue?raw';
import type { ComponentDemo } from '../types';

export const cThemePickerDemo: ComponentDemo = {
  name: 'CThemePicker',
  summary:
    'The theme picker is a button for the page header that lets the user switch the colour theme: light, dark or high contrast. Its icon shows the theme in use, and a click opens a menu of the three. Without `v-model` it changes the theme of the whole page and remembers the choice for the next visit, so usually it needs no props at all. Bind `v-model` only when your app keeps the theme itself.',
  component: CThemePicker,
  examples: [
    {
      title: 'In a header',
      description:
        'Put the picker at the end of the header, next to the other icon buttons. If the app lets people change the density too, put a `CDensityPicker` beside it. A choice here changes the whole page.',
      items: [],
      live: { component: PickersInHeader, source: pickersInHeaderSource },
    },
  ],
};
