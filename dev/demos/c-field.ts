import { h } from 'vue';
import { CButton, CField, CInput } from '../../src';
import FieldStates from './live/FieldStates.vue';
import fieldStatesSource from './live/FieldStates.vue?raw';
import FieldValidation from './live/FieldValidation.vue';
import fieldValidationSource from './live/FieldValidation.vue?raw';
import FieldSlots from './live/FieldSlots.vue';
import fieldSlotsSource from './live/FieldSlots.vue?raw';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 320px';

export const cFieldDemo: ComponentDemo = {
  name: 'CField',
  summary:
    'The label, the hint and the error of one control; the control inside owns only its box. The label names the control, the hint and error describe it, and `required` marks it. An error does the same three things for every control: the label, the message and the frame turn red. It replaces the hint under the control and the space animates to its height.',
  component: CField,
  control: { name: 'CInput', component: CInput },
  playgroundStyle: 'width: 320px',
  playgroundProps: {
    label: 'Cluster name',
    hint: 'Lowercase, hyphens, max 63 chars.',
    required: true,
  },
  examples: [
    {
      title: 'How the message changes',
      description:
        'Step through the states. A message coming or going slides the field open or shut and the field below moves with it; an error as tall as the hint takes its place without moving anything; a longer one grows by the difference.',
      items: [],
      live: { component: FieldStates, source: fieldStatesSource },
    },
    {
      title: 'Checked when you leave the field',
      description:
        'Type a name with a capital or a space, then press [[tab]]. The error shows from the first blur and goes as soon as the value is fixed, never on the first keystroke.',
      items: [],
      live: { component: FieldValidation, source: fieldValidationSource },
    },
    {
      title: 'Hint and error',
      description:
        'The error takes the hint’s place right under the control, never at the bottom of the form: an error far from its field makes people hunt for it. The label turns red too, because people scan labels, not the small text.',
      items: [
        {
          props: {
            label: 'Bucket name',
            hint: 'Lowercase letters, digits and hyphens.',
          },
          controlProps: { modelValue: 'logs-2026' },
          label: 'hint',
          context: { style: BOX },
        },
        {
          props: {
            label: 'Bucket name',
            hint: 'Lowercase letters, digits and hyphens.',
            error: 'Use lowercase letters only; “L” is not allowed.',
          },
          controlProps: { modelValue: 'Logs_2026' },
          label: 'error',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Your own markup in the label and the hint',
      description:
        'Every text of the field is also a slot: `label`, `hint`, `error`, and `label-end` for an action beside the label. Fill them with any markup, styled by your app: a muted unit after the label, code and a link in the hint. The label slot stays inside the `<label>`, so what you put there is read as the control’s name.',
      items: [],
      live: { component: FieldSlots, source: fieldSlotsSource },
    },
    {
      title: 'An error with a link, an action by the label',
      description:
        'When the message needs a link or a button, set `error` to `true` and put the message in the `error` slot. The `label-end` slot holds an action about the field at the end of the label’s line, outside the label itself.',
      alignTop: true,
      items: [
        {
          props: { label: 'Cluster name', error: true },
          controlProps: { modelValue: 'mcb-prod' },
          slotContent: {
            error: {
              render: () => [
                'A cluster with this name exists. ',
                h('a', { href: '#/CField' }, 'Open it'),
              ],
              code: 'A cluster with this name exists. <RouterLink to="/clusters/mcb-prod">Open it</RouterLink>',
            },
          },
          label: '#error',
          context: { style: BOX },
        },
        {
          props: {
            label: 'Secret key',
            hint: 'Shown once. Store it before you leave the page.',
          },
          controlProps: { type: 'password', modelValue: 'wJalrXUtnFEMI' },
          slotContent: {
            'label-end': {
              render: () =>
                h(CButton, { variant: 'link', size: 'xs' }, () => 'Generate'),
              code: '<CButton variant="link" size="xs">Generate</CButton>',
            },
          },
          label: '#label-end',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Required',
      description:
        'An asterisk after the label. Screen readers skip it and hear the control’s own `required` instead.',
      items: [
        {
          props: {
            label: 'Cluster name',
            hint: 'Lowercase, hyphens, max 63 chars.',
            required: true,
          },
          controlProps: { placeholder: 'prod-eu-central-1' },
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Message of any length',
      alignTop: true,
      description:
        'A field with no hint has no space under it until an error arrives. A long error wraps and the field grows by the difference.',
      items: [
        {
          props: {
            label: 'Bucket prefix',
            error: 'Prefix must end with a slash.',
          },
          controlProps: { modelValue: 'archive' },
          label: 'error, no hint',
          context: { style: BOX },
        },
        {
          props: {
            label: 'Retention window',
            hint: 'Days before an object becomes eligible for deletion.',
            error:
              'Retention cannot be shorter than the 14-day compliance floor set on this tenant, and the floor is inherited from the parent organization, so it cannot be lowered here.',
          },
          controlProps: { modelValue: '7' },
          label: 'long error',
          context: { style: BOX },
        },
      ],
    },
  ],
};
