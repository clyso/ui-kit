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
    'A field wraps one form control, such as an input or a select, and adds a label above it and a hint or an error message below it. Use it around every control in a form, so that all controls show their labels and errors in the same way. Put the control in the default slot and set `label`, `hint` and `error`. The label names the control for screen readers too, and `required` marks the field as required. When `error` is set, it replaces the hint, and the label and the control are marked as wrong. Inside a `CForm`, set `name` instead, and the form fills in the error from its rules.',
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
        'Step through the states. When a message appears or disappears, the space under the control opens or closes smoothly. An error as tall as the hint replaces it without moving anything.',
      items: [],
      live: { component: FieldStates, source: fieldStatesSource },
    },
    {
      title: 'Checked when you leave the field',
      description:
        'Type a name with a capital letter or a space, then press [[tab]]. The app sets `error` when the focus first leaves the field, and clears it as soon as the value is fixed. It never shows an error on the first keystroke.',
      items: [],
      live: { component: FieldValidation, source: fieldValidationSource },
    },
    {
      title: 'Hint and error',
      description:
        '`error` replaces the hint right under the control, and the label turns red too. Keep each message on its own field, never in a list at the bottom of the form.',
      items: [
        {
          props: {
            label: 'Bucket name',
            hint: 'Use lowercase letters, digits and hyphens.',
          },
          controlProps: { modelValue: 'logs-2026' },
          label: 'hint',
          context: { style: BOX },
        },
        {
          props: {
            label: 'Bucket name',
            hint: 'Use lowercase letters, digits and hyphens.',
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
        'Every text of the field is also a slot: `label`, `hint` and `error`, plus `label-after` for a help tip right after the label and `label-end` for an action at the end of the label’s line. Fill them with any markup that your app styles, such as a muted unit after the label, or code and a link in the hint. The `label` slot stays inside the `<label>` element, so screen readers read its content as the control’s name.',
      items: [],
      live: { component: FieldSlots, source: fieldSlotsSource },
    },
    {
      title: 'An error with a link, and an action next to the label',
      description:
        'When the message needs a link or a button, set `error` to `true` and put the message in the `error` slot. The `label-end` slot holds an action for the field at the end of the label’s line, outside the label itself.',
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
        '`required` puts an asterisk after the label. Screen readers skip the asterisk and announce that the control itself is required.',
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
        'A field without a hint has no space under the control until an error appears. A long error wraps onto several lines, and the field grows by the extra height.',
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
