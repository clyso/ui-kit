import { CButton, CTooltip } from '../../src';
import TooltipButtons from './live/TooltipButtons.vue';
import tooltipButtonsSource from './live/TooltipButtons.vue?raw';
import TooltipPlacement from './live/TooltipPlacement.vue';
import tooltipPlacementSource from './live/TooltipPlacement.vue?raw';
import TooltipValues from './live/TooltipValues.vue';
import tooltipValuesSource from './live/TooltipValues.vue?raw';
import type { ComponentDemo } from '../types';

export const cTooltipDemo: ComponentDemo = {
  name: 'CTooltip',
  summary:
    'A short label on hover or keyboard focus: the exact value behind a rounded one, a full date, the name of an icon button, why a button is off. Inverted to the opposite surface. One line of plain text, never the only place for something the user needs. The trigger is drawn as it is, with no wrapper.',
  component: CTooltip,
  control: {
    name: 'CButton',
    component: CButton,
    props: { icon: 'copy', label: 'Copy link' },
  },
  playgroundProps: { content: 'Copy link' },
  examples: [
    {
      title: 'The value behind a rounded one',
      description:
        'Text that takes no focus gets a tab stop, so the keyboard reaches the tooltip too. The pointer waits `delay` (400 ms); focus from the keyboard shows it at once, [[esc]] hides it.',
      items: [],
      live: { component: TooltipValues, source: tooltipValuesSource },
    },
    {
      title: 'Icon buttons, and a button that is off',
      description:
        'Moving along a row of icon buttons shows each label at once, with no second wait. A disabled button takes no pointer: wrap it in a `<span>`, which also gets the tab stop, so the reason can be read from the keyboard.',
      items: [],
      live: { component: TooltipButtons, source: tooltipButtonsSource },
    },
    {
      title: 'Placement',
      description:
        'Above by default, centred. It flips to the other side when there is no room, and slides along the edge of the window with its arrow still on the trigger.',
      items: [],
      live: { component: TooltipPlacement, source: tooltipPlacementSource },
    },
  ],
};
