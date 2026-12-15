import { CKeyValueInput } from '../../src';
import KeyValueMetadata from './live/KeyValueMetadata.vue';
import keyValueMetadataSource from './live/KeyValueMetadata.vue?raw';
import KeyValueForm from './live/KeyValueForm.vue';
import keyValueFormSource from './live/KeyValueForm.vue?raw';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 460px; max-width: 100%';
const NARROW = 'display: block; width: 300px; max-width: 100%';

const LABELS = [
  { key: 'env', value: 'production' },
  { key: 'team', value: 'billing' },
  { key: 'cost-center', value: '4711' },
];

export const cKeyValueInputDemo: ComponentDemo = {
  name: 'CKeyValueInput',
  summary:
    'A key–value input lets the user type a list of pairs, each made of a key and a value, such as bucket labels, tags or the S3 metadata of an object. Each pair is a row with two inputs; the user adds and removes rows. For single words without values, use `CTagInput`. `v-model` holds an array of `{ key, value }` objects in the order they were typed. A key typed twice is marked as an error until it is fixed. [[enter]] in a key moves to its value, [[enter]] in a value adds a new row below, and [[backspace]] in an empty row removes it. A row shows its error message once the focus leaves it; `validate()` shows all the messages at once, for example on submit. When the component is narrower than 440 px, each key stands above its value.',
  component: CKeyValueInput,
  playgroundStyle: 'width: 460px; max-width: 100%',
  playgroundProps: {
    modelValue: LABELS,
    keyPlaceholder: 'env',
    valuePlaceholder: 'production',
    ariaLabel: 'Bucket labels',
  },
  examples: [
    {
      title: 'States',
      description:
        'The input can be empty or hold rows. A repeated key and a value without a key are marked as errors once the focus leaves the row: click into one and out again. A `readonly` input shows no buttons, and a `disabled` one is off.',
      alignTop: true,
      items: [
        {
          props: { ariaLabel: 'Bucket labels', modelValue: [] },
          label: 'empty',
          context: { style: BOX },
        },
        {
          props: { ariaLabel: 'Bucket labels', modelValue: LABELS },
          label: 'with rows',
          context: { style: BOX },
        },
        {
          props: {
            ariaLabel: 'Bucket labels',
            modelValue: [
              { key: 'env', value: 'production' },
              { key: 'env', value: 'staging' },
              { key: '', value: 'orphan' },
            ],
          },
          label: 'to fix',
          context: { style: BOX },
        },
        {
          props: {
            ariaLabel: 'Bucket labels',
            modelValue: LABELS,
            readonly: true,
          },
          label: 'readonly',
          context: { style: BOX },
        },
        {
          props: {
            ariaLabel: 'Bucket labels',
            modelValue: LABELS,
            disabled: true,
          },
          label: 'disabled',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'S3 object metadata',
      description:
        '`keyPrefix` shows the `x-amz-meta-` that is sent with every key; the prefix stands before the input and is not part of the key. `keyPattern` and `validateKey` check the key: try `X-Amz-Meta-Owner`. `validateValue` checks the value: try `✓ approved`. `max` allows at most ten rows. Inside a `CField`, the field’s label names the group, and the Save button calls `validate()`.',
      items: [],
      live: { component: KeyValueMetadata, source: keyValueMetadataSource },
    },
    {
      title: 'In a form',
      description:
        'In a `CForm`, give the `CField` a rule whose `validator` calls `validate()` through a template ref and returns a message while there are issues. On submit, every wrong row is then marked, the field says what to do, and the form is not sent. Each later change checks the rows again. Press Save labels: the repeated `env` key is marked.',
      items: [],
      live: { component: KeyValueForm, source: keyValueFormSource },
    },
    {
      title: 'Narrow and small',
      description:
        'In a side panel or on a phone, each key stands above its value. Use `size="sm"` in a dense panel.',
      alignTop: true,
      items: [
        {
          props: { ariaLabel: 'Tags', modelValue: LABELS.slice(0, 2) },
          label: '300 px',
          context: { style: NARROW },
        },
        {
          props: {
            ariaLabel: 'Tags',
            modelValue: LABELS.slice(0, 2),
            size: 'sm',
          },
          label: 'sm',
          context: { style: BOX },
        },
      ],
    },
  ],
};
