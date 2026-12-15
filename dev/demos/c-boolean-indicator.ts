import { CBooleanIndicator } from '../../src';
import BooleanSettings from './live/BooleanSettings.vue';
import booleanSettingsSource from './live/BooleanSettings.vue?raw';
import type { ComponentDemo } from '../types';

export const cBooleanIndicatorDemo: ComponentDemo = {
  name: 'CBooleanIndicator',
  summary:
    'A boolean indicator shows a yes-or-no value as a word with an icon: “Yes”, “No”, or “Unknown” when the value is not known. Use it to show the state of a setting or a fact that the user reads but does not change here. For a setting the user can change, use a `CSwitch`. Set `value` to `true`, `false` or `null`, and use `labels` to replace the words, for example with “On” and “Off”.',
  component: CBooleanIndicator,
  playgroundProps: { value: true },
  examples: [
    {
      title: 'Three states',
      description:
        '`value` can be `true`, `false`, or `null` for a value that is not known, for example because it has not loaded yet or does not apply.',
      items: [
        { props: { value: true } },
        { props: { value: false } },
        { props: { value: null } },
      ],
    },
    {
      title: 'Own words and a small size',
      description:
        'Use `labels` to choose words that say what the value means, such as “On” and “Off”. Use `size="sm"` in a table row.',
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
        'A table of settings uses `size="sm"`. One of the values is `null`, so it shows as unknown.',
      items: [],
      live: { component: BooleanSettings, source: booleanSettingsSource },
    },
  ],
};
