import { CButton, CTooltip } from '../../src';
import TooltipContent from './live/TooltipContent.vue';
import tooltipContentSource from './live/TooltipContent.vue?raw';
import TooltipDelay from './live/TooltipDelay.vue';
import tooltipDelaySource from './live/TooltipDelay.vue?raw';
import TooltipDisabled from './live/TooltipDisabled.vue';
import tooltipDisabledSource from './live/TooltipDisabled.vue?raw';
import TooltipKeyboard from './live/TooltipKeyboard.vue';
import tooltipKeyboardSource from './live/TooltipKeyboard.vue?raw';
import TooltipLong from './live/TooltipLong.vue';
import tooltipLongSource from './live/TooltipLong.vue?raw';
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
    'A short label on hover or keyboard focus: the exact value behind a rounded one, a full date, the name of an icon button, why a button is off. Light on dark and dark on light, so it stands off the page. A line or two of text, never the only place for something the user needs. The trigger is drawn as it is, with no wrapper.',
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
        'Twelve places: a side, and along it the start, the middle or the end. Above the middle by default. It flips to the other side when there is no room, and slides along the edge of the window with its arrow still on the trigger.',
      items: [],
      live: { component: TooltipPlacement, source: tooltipPlacementSource },
    },
    {
      title: 'Content with markup',
      description:
        'The `#content` slot in place of `content`: a shortcut drawn by `CKbd`, a value in bold. Keep it to a line or two; anything to click belongs in a `CPopover`.',
      items: [],
      live: { component: TooltipContent, source: tooltipContentSource },
    },
    {
      title: 'Long text',
      description:
        'Wraps at `--tooltip-max-width` (320 px). A tooltip that needs more than two lines is a sign the text belongs on the page.',
      items: [],
      live: { component: TooltipLong, source: tooltipLongSource },
    },
    {
      title: 'Delay',
      description:
        '`delay` is how long the pointer rests before the tooltip shows: 400 ms by default. Keyboard focus shows it at once, whatever the delay.',
      items: [],
      live: { component: TooltipDelay, source: tooltipDelaySource },
    },
    {
      title: 'Turned off',
      description:
        '`disabled` keeps the tooltip from showing and leaves the trigger as it is: for a label that is already written out, such as an icon button with its text beside it.',
      items: [],
      live: { component: TooltipDisabled, source: tooltipDisabledSource },
    },
    {
      title: 'No tab stop',
      description:
        'Text that takes no focus gets a tab stop for its tooltip. `keyboard` off drops it where the keyboard has another way to the same words: here the names are listed in full below.',
      items: [],
      live: { component: TooltipKeyboard, source: tooltipKeyboardSource },
    },
  ],
};
