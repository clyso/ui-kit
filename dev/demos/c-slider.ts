import { CSlider } from '../../src';
import SliderBasic from './live/SliderBasic.vue';
import SliderChange from './live/SliderChange.vue';
import sliderChangeSource from './live/SliderChange.vue?raw';
import SliderScene from './live/SliderScene.vue';
import sliderBasicSource from './live/SliderBasic.vue?raw';
import SliderExact from './live/SliderExact.vue';
import sliderExactSource from './live/SliderExact.vue?raw';
import SliderStates from './live/SliderStates.vue';
import sliderStatesSource from './live/SliderStates.vue?raw';
import SliderSteps from './live/SliderSteps.vue';
import sliderStepsSource from './live/SliderSteps.vue?raw';
import type { ComponentDemo } from '../types';

export const cSliderDemo: ComponentDemo = {
  name: 'CSlider',
  summary:
    'A slider lets the user pick a value from a range by dragging a thumb along a track. Use it when an approximate value is enough, such as a level, a share or a time window. When the user knows the exact number, such as a port or a byte count, use a `CInputNumber` instead. Bind the value with `v-model` and set the limits with `min`, `max` and `step`. Add `range` to show two thumbs and pick a range of values. From the keyboard, each thumb is a separate tab stop: the arrow keys move it by one step, [[shift]] + arrow, [[pageup]] and [[pagedown]] by ten steps, and [[home]] and [[end]] move it to the ends. A click on the track moves the nearest thumb there.',
  component: CSlider,
  scene: SliderScene,
  playgroundModelShape: ({ range, modelValue, min }) => {
    if (range && typeof modelValue === 'number') {
      return [typeof min === 'number' ? min : 0, modelValue];
    }

    return !range && Array.isArray(modelValue) ? modelValue[1] : undefined;
  },
  playgroundProps: { modelValue: 40, ariaLabel: 'Share' },
  playgroundStyle: 'width: min(420px, 100%)',
  examples: [
    {
      title: 'One value and a range',
      description:
        'Show the current value in the field’s label, so the user sees the result while dragging. With `range`, `v-model` is a pair of values, and the label shows them as "from–to".',
      live: { component: SliderBasic, source: sliderBasicSource },
      items: [],
    },
    {
      title: 'Ticks and marks',
      description:
        '`ticks` draws a tick at every step; use it for a slider with few steps. `marks` shows labels at the important values instead of the min and max. `format` turns a value into text, so a screen reader reads the value the same way as the labels show it. `show-tooltip` shows a tooltip above the track with the value under the mouse pointer, or the value of the thumb being dragged; hover over the second slider to see it. `format-tooltip` sets a different text for the tooltip.',
      live: { component: SliderSteps, source: sliderStepsSource },
      items: [],
    },
    {
      title: 'With an exact field',
      description:
        'When the user may want both to drag and to type an exact value, put a `CInputNumber` in the `#end` slot and bind it to the same value. It appears on the same line, after the track.',
      live: { component: SliderExact, source: sliderExactSource },
      items: [],
    },
    {
      title: 'Save when the user lets go',
      description:
        '`v-model` updates on every move while the thumb is dragged, so the label stays current. The `change` event fires once, when the user lets go of the thumb or after a key press moves it. Save the value in `change`, not on every move. Its value has the same type as `v-model`: a number, or a pair with `range`.',
      live: { component: SliderChange, source: sliderChangeSource },
      items: [],
    },
    {
      title: 'States',
      description:
        'An `error` on the `CField` marks the slider as invalid; outside a field, use the `invalid` prop. Drag the first slider below 13 to clear the error. A `disabled` slider cannot be changed, but its value stays visible. `size="touch"` makes the thumb bigger; on a touch screen the slider uses this size automatically.',
      live: { component: SliderStates, source: sliderStatesSource },
      items: [],
    },
  ],
};
