import { CBooleanIndicator } from '../../src';
import BooleanSettings from './live/BooleanSettings.vue';
import booleanSettingsSource from './live/BooleanSettings.vue?raw';
import type { ComponentDemo } from '../types';

export const cBooleanIndicatorDemo: ComponentDemo = {
  name: 'CBooleanIndicator',
  summary:
    'Yes, no, or not known, as a word with an icon, to report a setting or a fact. Set `value`; `labels` changes the words. For a setting the user changes, use a `CSwitch`.',
  component: CBooleanIndicator,
  playgroundProps: { value: true },
  examples: [
    {
      title: 'Three states',
      description:
        '`true`, `false`, and `null` for a value that is not known (not loaded, does not apply).',
      items: [
        { props: { value: true } },
        { props: { value: false } },
        { props: { value: null } },
      ],
    },
    {
      title: 'Words of its own',
      description: '`labels` for what the value means. `sm` in a table row.',
      items: [
        {
          props: { value: true, labels: { yes: 'On', no: 'Off' } },
          label: 'on / off',
        },
        { props: { value: true, size: 'sm' }, label: 'sm' },
      ],
    },
    {
      title: 'In a table',
      description:
        'Columns of settings at `size="sm"`; one lock is `null`, not known.',
      items: [],
      live: { component: BooleanSettings, source: booleanSettingsSource },
    },
  ],
};
