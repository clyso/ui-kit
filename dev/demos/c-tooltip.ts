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
    'A tooltip is a short text label that appears when the user points at an element or moves the keyboard focus to it. Use it for the exact value behind a rounded one, a full date, the name of an icon button, or the reason a button is disabled. Wrap the trigger element and give the text in `content`. Keep it to a line or two of text, and never put something the user needs only in a tooltip. For anything the user can click, use a `CPopover`.',
  component: CTooltip,
  control: {
    name: 'CButton',
    component: CButton,
    props: { icon: 'copy', label: 'Copy link' },
  },
  playgroundProps: { content: 'Copy link' },
  examples: [
    {
      title: 'The exact value behind a rounded one',
      description:
        'Text that takes no focus gets a tab stop, so keyboard users can reach the tooltip too. With the pointer, the tooltip waits `showDelay` (400 ms); keyboard focus shows it at once, and [[esc]] hides it.',
      items: [],
      live: { component: TooltipValues, source: tooltipValuesSource },
    },
    {
      title: 'Icon buttons and a disabled button',
      description:
        'When the pointer moves along a row of icon buttons, each label shows at once, without waiting again. A disabled button does not react to the pointer, so wrap it in a `<span>`. The `<span>` also gets the tab stop, so keyboard users can read the reason too.',
      items: [],
      live: { component: TooltipButtons, source: tooltipButtonsSource },
    },
    {
      title: 'Placement',
      description:
        '`placement` has twelve positions: a side and, along it, the start, the middle or the end. The default is above the middle. If there is no room, the tooltip flips to the other side.',
      items: [],
      live: { component: TooltipPlacement, source: tooltipPlacementSource },
    },
    {
      title: 'Content with markup',
      description:
        'Use the `#content` slot instead of `content` for markup, such as a shortcut drawn with `CKbd` or a value in bold. Keep it to a line or two; anything to click belongs in a `CPopover`.',
      items: [],
      live: { component: TooltipContent, source: tooltipContentSource },
    },
    {
      title: 'Long text',
      description:
        'Long text wraps. If a tooltip needs more than two lines, the text probably belongs on the page.',
      items: [],
      live: { component: TooltipLong, source: tooltipLongSource },
    },
    {
      title: 'Delay',
      description:
        '`showDelay` is how long the pointer must rest on the trigger before the tooltip shows: 400 ms by default. Keyboard focus shows it at once, whatever the delay.',
      items: [],
      live: { component: TooltipDelay, source: tooltipDelaySource },
    },
    {
      title: 'Turned off',
      description:
        '`disabled` stops the tooltip from showing and leaves the trigger as it is. Use it when the label is already written out, such as an icon button with its text next to it.',
      items: [],
      live: { component: TooltipDisabled, source: tooltipDisabledSource },
    },
    {
      title: 'No tab stop',
      description:
        'Text that takes no focus gets a tab stop for its tooltip. Turn `keyboard` off to remove it when the keyboard has another way to the same words; here the names are listed in full below.',
      items: [],
      live: { component: TooltipKeyboard, source: tooltipKeyboardSource },
    },
  ],
};
