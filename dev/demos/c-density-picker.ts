import { CDensityPicker } from '../../src';
import PickersInHeader from './live/PickersInHeader.vue';
import pickersInHeaderSource from './live/PickersInHeader.vue?raw';
import type { ComponentDemo } from '../types';

export const cDensityPickerDemo: ComponentDemo = {
  name: 'CDensityPicker',
  summary:
    'The density button for a header: it opens a menu of `compact`, `cozy` and `comfortable`, and its icon shows the one in use. Left unbound it changes the page’s density and remembers it; bind `v-model` to keep the choice yourself.',
  component: CDensityPicker,
  examples: [
    {
      title: 'In a header',
      description:
        'Beside `CThemePicker`. Most apps keep density in their settings; a console read all day, or a kit’s docs, may keep it in the header.',
      items: [],
      live: { component: PickersInHeader, source: pickersInHeaderSource },
    },
  ],
};
