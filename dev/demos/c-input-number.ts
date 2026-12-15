import { CInputNumber } from '../../src';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 200px';

export const cInputNumberDemo: ComponentDemo = {
  name: 'CInputNumber',
  summary:
    'A number input lets the user enter a number by typing it or by pressing the minus and plus buttons at its end. Use it for counts, sizes and limits; set `min`, `max` and `step` to fit the value. `v-model` holds the number, or `null` while the field is empty. While the user types, `v-model` changes only when the text is already a complete, allowed number. When the user leaves the field, the rest is fixed: the value is clamped to `min` and `max`, rounded to `precision`, or put back if the text is not a number. The arrow keys change the value by one step, [[pageup]] and [[pagedown]] by ten steps, and [[home]] and [[end]] jump to the bounds. Holding a button down repeats it. The mouse wheel never changes the value.',
  component: CInputNumber,
  playgroundStyle: 'width: 220px',
  playgroundProps: { modelValue: 8, min: 1, max: 64, ariaLabel: 'Workers' },
  examples: [
    {
      title: 'From the keyboard',
      description:
        '[[tab]] moves the focus to the field, not to its buttons, because the keys do the same work from inside the field. Click in the field and press [[up]] or [[down]] for one step, [[pageup]] or [[pagedown]] for ten steps, [[home]] or [[end]] to jump to the bounds, and [[enter]] to fix what you typed. Pointing at a button shows its key.',
      items: [
        {
          props: { modelValue: 8, min: 1, max: 64, ariaLabel: 'Workers' },
          label: '[[up]] [[down]] · [[pageup]] [[pagedown]] · [[home]] [[end]]',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Bounds',
      description:
        '`min` and `max` set the bounds, and a button turns off when the value reaches its bound. Here the minimum is three replicas, so the minus button is off. Type 1 and leave the field: the value comes back as 3.',
      items: [
        {
          props: { modelValue: 8, min: 1, max: 64, ariaLabel: 'Workers' },
          label: 'min 1, max 64',
          context: { style: BOX },
        },
        {
          props: { modelValue: 3, min: 3, max: 7, ariaLabel: 'Replicas' },
          label: 'at min 3',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'A unit, and an empty value',
      description:
        'Put the unit in the `suffix` slot; it appears right after the number and before the buttons. `clearable` adds a button that empties the field and sets the value to `null`, which here means “no limit” for a quota. Pressing plus on an empty field starts at the allowed value nearest to zero.',
      items: [
        {
          props: {
            modelValue: 1000,
            min: 1,
            clearable: true,
            placeholder: 'No limit',
            ariaLabel: 'Quota',
          },
          slotText: { suffix: 'MB' },
          label: 'clearable, #suffix',
          context: { style: 'display: block; width: 240px' },
        },
        {
          props: {
            modelValue: null,
            min: 1,
            clearable: true,
            placeholder: 'No limit',
            ariaLabel: 'Max buckets',
          },
          label: 'empty',
          context: { style: 'display: block; width: 240px' },
        },
      ],
    },
    {
      title: 'Fractions',
      description:
        '`step` can be a fraction, and the sums stay exact (0.1 + 0.2 gives 0.3). `precision` sets how many decimal places are shown, and rounds the typed value when the user leaves the field.',
      items: [
        {
          props: {
            modelValue: 0.2,
            min: 0,
            max: 1,
            step: 0.05,
            precision: 2,
            ariaLabel: 'Target ratio',
          },
          label: 'step 0.05, precision 2',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'States',
      description:
        '`invalid` marks the value as wrong for an input outside a `CField`; inside a field, the field’s `error` does this. A `readonly` input can be focused and copied, but not changed. A `disabled` input cannot take focus.',
      items: [
        {
          props: { modelValue: 70000, invalid: true, ariaLabel: 'Port' },
          label: 'invalid',
          context: { style: BOX },
        },
        {
          props: { modelValue: 6789, readonly: true, ariaLabel: 'Port' },
          label: 'readonly',
          context: { style: BOX },
        },
        {
          props: { modelValue: 3, disabled: true, ariaLabel: 'Replicas' },
          label: 'disabled',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Sizes',
      description:
        'The sizes are the same as those of `CInput`. `touch` makes the buttons wider for a finger.',
      items: [
        {
          props: { modelValue: 8, size: 'sm', ariaLabel: 'sm' },
          label: 'sm',
          context: { style: BOX },
        },
        {
          props: { modelValue: 8, ariaLabel: 'md' },
          label: 'md',
          context: { style: BOX },
        },
        {
          props: { modelValue: 8, size: 'lg', ariaLabel: 'lg' },
          label: 'lg',
          context: { style: BOX },
        },
        {
          props: { modelValue: 8, size: 'touch', ariaLabel: 'touch' },
          label: 'touch',
          context: { style: BOX },
        },
      ],
    },
  ],
};
