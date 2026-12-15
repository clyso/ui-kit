import { CDensityPicker } from '../../src';
import PickersInHeader from './live/PickersInHeader.vue';
import pickersInHeaderSource from './live/PickersInHeader.vue?raw';
import type { ComponentDemo } from '../types';

export const cDensityPickerDemo: ComponentDemo = {
  name: 'CDensityPicker',
  summary:
    'The density picker is a button for the page header that lets the user choose how tightly the interface is packed: `compact`, `cozy` or `comfortable`. Density sets the size of controls, rows and spacing. Its icon shows the density in use, and a click opens a menu of the three. Without `v-model` it changes the density of the whole page and remembers the choice for the next visit. Bind `v-model` only when your app keeps the density itself.',
  component: CDensityPicker,
  examples: [
    {
      title: 'In a header',
      description:
        'Put the picker next to `CThemePicker`. Most apps offer density in their settings page instead. A header is a good place for it in a console that people use all day, or in the docs of a UI kit.',
      items: [],
      live: { component: PickersInHeader, source: pickersInHeaderSource },
    },
  ],
};
