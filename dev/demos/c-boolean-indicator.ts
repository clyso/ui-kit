import { CBooleanIndicator } from '../../src';
import BooleanSettings from './live/BooleanSettings.vue';
import booleanSettingsSource from './live/BooleanSettings.vue?raw';
import type { ComponentDemo } from '../types';

export const cBooleanIndicatorDemo: ComponentDemo = {
  name: 'CBooleanIndicator',
  summary:
    'Yes, no, or not known, as a word with an icon: never a colour alone, never a bare check mark. The name of the old kit’s component, kept so a migration finds it. For a setting the user changes, use a switch; this one only reports.',
  component: CBooleanIndicator,
  playgroundProps: { value: true },
  examples: [
    {
      title: 'Three states',
      description:
        '`true`, `false`, and `null` for a value that is not known (not loaded, does not apply). The word carries it; the icon’s colour only reinforces it.',
      items: [
        { props: { value: true } },
        { props: { value: false } },
        { props: { value: null } },
      ],
    },
    {
      title: 'Words of its own',
      description:
        '`labels` for what the value means or for another language. `sm` in a table row.',
      items: [
        {
          props: { value: true, labels: { yes: 'On', no: 'Off' } },
          label: 'on / off',
        },
        {
          props: {
            value: false,
            labels: { yes: 'Ja', no: 'Nein', unknown: 'Unbekannt' },
          },
          label: 'German',
        },
        { props: { value: true, size: 'sm' }, label: 'sm' },
      ],
    },
    {
      title: 'In a table',
      description: 'A column of settings, one of them not known.',
      items: [],
      live: { component: BooleanSettings, source: booleanSettingsSource },
    },
  ],
};
