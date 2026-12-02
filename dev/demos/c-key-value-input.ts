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
    'Pairs of a key and a value the user types: bucket labels, tags, an object’s S3 metadata. `v-model` is an array of `{ key, value }` in the order typed; a key typed twice is marked until it is fixed. [[enter]] in a key goes to its value; [[enter]] in a value adds a row under it; [[backspace]] in an empty row takes it out. A row’s message shows once the focus leaves it, and `validate()` shows them all on submit (in a `CForm`, from a rule’s `validator`). Narrower than 440 px, each key stands over its value. For bare words, use `CTagInput`.',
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
        'Empty, with rows, a repeated key and a value with no key (marked once the row is left: click into one and out), `readonly` with no buttons, and `disabled`.',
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
        '`keyPrefix` shows the `x-amz-meta-` every key is sent with, outside the key. `keyPattern` and `validateKey` check the key: try `X-Amz-Meta-Owner`. `validateValue` checks the value: try `✓ approved`. `max` stops at ten rows. Inside a `CField` the label names the group, and Save calls `validate()`.',
      items: [],
      live: { component: KeyValueMetadata, source: keyValueMetadataSource },
    },
    {
      title: 'In a form',
      description:
        'In a `CForm`, give the `CField` a rule whose `validator` calls `validate()` on a template ref and returns a message while it finds issues. A submit then marks every wrong row, the item says what to do, and the form is not sent; each change checks again. Press Save labels: the repeated `env` is marked.',
      items: [],
      live: { component: KeyValueForm, source: keyValueFormSource },
    },
    {
      title: 'Narrow and small',
      description:
        'In a side panel or on a phone the key stands over its value. `size="sm"` for a dense panel.',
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
