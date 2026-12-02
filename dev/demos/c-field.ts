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
    'The `label`, the `hint` and the `error` of one control: put the control in the default slot. The label names the control, the hint and the error describe it, and `required` marks it. An `error` replaces the hint under the control and marks the label and the control as wrong, the same way for every control.',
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
        'Step through the states. A message coming or going opens or closes the space under the control; an error as tall as the hint takes its place without moving anything.',
      items: [],
      live: { component: FieldStates, source: fieldStatesSource },
    },
    {
      title: 'Checked when you leave the field',
      description:
        'Type a name with a capital or a space, then press [[tab]]. The app sets `error` from the first blur and clears it as soon as the value is fixed, never on the first keystroke.',
      items: [],
      live: { component: FieldValidation, source: fieldValidationSource },
    },
    {
      title: 'Hint and error',
      description:
        '`error` takes the hint’s place right under the control, and the label shows the error too. Keep each message on its own field, never in a list at the bottom of the form.',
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
        'Every text of the field is also a slot: `label`, `hint`, `error`, `label-after` for a help tip right after the label, and `label-end` for an action at the end of its line. Fill them with any markup, styled by your app: a muted unit after the label, code and a link in the hint. The label slot stays inside the `<label>`, so what you put there is read as the control’s name.',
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
                h(
                  CButton,
                  { variant: 'link', color: 'primary', href: 'CField' },
                  () => 'Open it',
                ),
              ],
              code: 'A cluster with this name exists. <CButton variant="link" color="primary" to="/clusters/mcb-prod">Open it</CButton>',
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
        '`required` puts an asterisk after the label. Screen readers hear the control’s own `required` instead.',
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
