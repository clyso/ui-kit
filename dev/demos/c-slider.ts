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
    'A value picked roughly, in one gesture: a level, a share, a band. One thumb, or two with `range`. Each thumb is its own tab stop: arrows step, [[shift]] or [[pageup]] / [[pagedown]] by ten, [[home]] and [[end]] to the ends; a press on the track moves the nearer thumb. Anything known exactly (a port, a byte count) is a `CInputNumber`.',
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
      title: 'One value and a band',
      description:
        'Put the value in the field’s label, so the user sees the result of the drag. With `range`, `v-model` is a pair and the label reads "from–to".',
      live: { component: SliderBasic, source: sliderBasicSource },
      items: [],
    },
    {
      title: 'Ticks and marks',
      description:
        '`ticks` draws a tick at every step, for a slider of a few steps. `marks` puts labels at the values that matter in place of the two ends; `format` reads the values the same way to a screen reader.',
      live: { component: SliderSteps, source: sliderStepsSource },
      items: [],
    },
    {
      title: 'With an exact field',
      description:
        "Where both roughly and exactly matter, the `#end` slot puts a `CInputNumber` on the track's line, bound to the same value.",
      live: { component: SliderExact, source: sliderExactSource },
      items: [],
    },
    {
      title: 'Save when let go',
      description:
        '`v-model` follows the thumb on every move of a drag, so the label keeps up. `change` comes once, when the thumb is let go or a key has moved it: save there, not on every move. It is typed as `v-model` is: a number, or a pair with `range`.',
      live: { component: SliderChange, source: sliderChangeSource },
      items: [],
    },
    {
      title: 'States',
      description:
        'A `CField` error marks the slider (`invalid` outside a field): drag below 13 to clear it. `disabled` keeps its value readable. `size="touch"` gives a bigger thumb, and any touch screen gets it on its own.',
      live: { component: SliderStates, source: sliderStatesSource },
      items: [],
    },
  ],
};
