import { CInputNumber } from '../../src';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 200px';

export const cInputNumberDemo: ComponentDemo = {
  name: 'CInputNumber',
  summary:
    'A number, typed or stepped with the minus and plus at its end. While you type, only a whole, allowed value goes out; leaving the field settles the rest: clamped to `min` and `max`, rounded to `precision`, or put back if it is no number. The arrow keys step, [[pageup]] and [[pagedown]] take ten steps, [[home]] and [[end]] go to the bounds; a held button repeats. The wheel never changes it.',
  component: CInputNumber,
  playgroundStyle: 'width: 220px',
  playgroundProps: { modelValue: 8, min: 1, max: 64, ariaLabel: 'Workers' },
  examples: [
    {
      title: 'From the keyboard',
      description:
        '[[tab]] goes to the field, not to its buttons: the keys do from inside the field what the buttons do. Click in the field and press [[up]] or [[down]] for one step, [[pageup]] or [[pagedown]] for ten, [[home]] or [[end]] for the bounds, [[enter]] to settle what you typed. Pointing at a button shows its key.',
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
        '`min` and `max` turn a button off at its bound: three replicas is the floor here, so minus is off. Type 1 and leave the field: it comes back as 3.',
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
        'The unit goes in the `suffix` slot, right after the number and before the buttons. `clearable` empties the field to `null`, which means "no limit" for a quota; plus on an empty field starts at the allowed value nearest zero.',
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
        '`step` can be a fraction; the sums stay exact. `precision` fixes the places shown and rounds what is typed when the field is left.',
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
        '`invalid` marks a number outside a field; inside one, the field’s `error` does it. `readonly` can be focused and copied, not stepped. `disabled` takes no focus.',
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
        'The sizes of `CInput`. `touch` widens the buttons for a finger.',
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
