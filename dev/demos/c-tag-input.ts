import { CTagInput } from '../../src';
import TagLabels from './live/TagLabels.vue';
import tagLabelsSource from './live/TagLabels.vue?raw';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 320px';

export const cTagInputDemo: ComponentDemo = {
  name: 'CTagInput',
  summary:
    'Free text in, each entry a tag; no list to pick from. Use it when the values are not a known set: bucket labels, an allow-list of addresses. When they are, use the select with `multiple`. The box and the tags are the multiple select’s. [[enter]] adds what is typed, and nothing else does: not a comma, not [[tab]], since a tag may hold either; a paste stays text; a click elsewhere keeps a half-typed tag. [[left]] walks into the tags, [[backspace]] or [[delete]] takes the one under the cursor.',
  component: CTagInput,
  playgroundStyle: 'width: 320px',
  playgroundProps: {
    modelValue: ['Lisbon', 'Oslo'],
    placeholder: 'Add a city…',
    label: 'Cities',
  },
  examples: [
    {
      title: 'States',
      description:
        'Empty, with tags, `invalid` for a tag input outside a field, `readonly` (focusable, the tags read and copied but not changed, no caret) and `disabled` (dimmed, takes neither the focus nor a caret); both drop the tags’ ×.',
      alignTop: true,
      items: [
        {
          props: { placeholder: 'Add a city…', label: 'Cities' },
          label: 'empty',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: ['Lisbon', 'Oslo', 'Frankfurt'],
            label: 'Cities',
          },
          label: 'with tags',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: ['Lisbon'],
            invalid: true,
            label: 'Cities',
          },
          label: 'invalid',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: ['Lisbon', 'Oslo'],
            disabled: true,
            label: 'Cities',
          },
          label: 'disabled',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: ['Lisbon', 'Oslo'],
            readonly: true,
            label: 'Cities',
          },
          label: 'readonly',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Checked before it goes in',
      description:
        'There is no wrong tag in the box: a tag exists only once it was let in. `validate` checks the text on [[enter]] and its message goes to `v-model:error`, which the `CField` shows in its own error slot, red label and border, as for any control. The text stays for fixing, and the message goes as soon as it is right. A tag already in the list is refused the same way, with `duplicateMessage`. Try `owner platform`, then `team:billing`.',
      live: { component: TagLabels, source: tagLabelsSource },
      items: [],
    },
    {
      title: 'Limits and sizes',
      description:
        '`max`: at that many tags the field takes no more typing; [[backspace]] still takes the last one. `clearable` puts one button at the end that removes them all. `size` as every field: `sm` for a toolbar.',
      alignTop: true,
      items: [
        {
          props: {
            modelValue: ['Anna', 'Ben', 'Chloe'],
            max: 3,
            label: 'Reviewers',
          },
          label: 'max 3, full',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: ['Lisbon', 'Oslo'],
            clearable: true,
            size: 'sm',
            label: 'Cities',
          },
          label: 'clearable, sm',
          context: { style: 'display: block; width: 240px' },
        },
        {
          props: {
            modelValue: ['Lisbon', 'Oslo'],
            size: 'lg',
            label: 'Cities',
          },
          label: 'lg',
          context: { style: BOX },
        },
      ],
    },
  ],
};
