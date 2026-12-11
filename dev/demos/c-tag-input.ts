import { CTagInput } from '../../src';
import TagLabels from './live/TagLabels.vue';
import tagLabelsSource from './live/TagLabels.vue?raw';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 320px';

export const cTagInputDemo: ComponentDemo = {
  name: 'CTagInput',
  summary:
    'Free text in, each entry a tag; no list to pick from. Use it when the values are not a known set: bucket labels, an allow-list of addresses. When they are, use `CSelect` with `multiple`. `v-model` is the list of tags. Only [[enter]] adds what is typed: not a comma, not [[tab]], not a paste; a click elsewhere keeps a half-typed tag. [[left]] walks into the tags, naming each to a screen reader, and [[backspace]] or [[delete]] takes the one under the cursor.',
  component: CTagInput,
  playgroundStyle: 'width: 320px',
  playgroundProps: {
    modelValue: ['Lisbon', 'Oslo'],
    placeholder: 'Add a city…',
    ariaLabel: 'Cities',
  },
  examples: [
    {
      title: 'States',
      description:
        'Empty, with tags, `invalid` for a tag input outside a field, `readonly` (the tags can be focused and copied, not changed) and `disabled` (takes no focus).',
      alignTop: true,
      items: [
        {
          props: { placeholder: 'Add a city…', ariaLabel: 'Cities' },
          label: 'empty',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: ['Lisbon', 'Oslo', 'Frankfurt'],
            ariaLabel: 'Cities',
          },
          label: 'with tags',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: ['Lisbon'],
            invalid: true,
            ariaLabel: 'Cities',
          },
          label: 'invalid',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: ['Lisbon', 'Oslo'],
            disabled: true,
            ariaLabel: 'Cities',
          },
          label: 'disabled',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: ['Lisbon', 'Oslo'],
            readonly: true,
            ariaLabel: 'Cities',
          },
          label: 'readonly',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Checked before it goes in',
      description:
        '`validate` checks the text on [[enter]]; a refused tag stays as text for fixing, and its message goes to `v-model:error` for the `CField` to show. The message goes as soon as the text is right. A tag already in the list is refused the same way, with `duplicateMessage`. Try `owner platform`, then `team:billing`.',
      live: { component: TagLabels, source: tagLabelsSource },
      items: [],
    },
    {
      title: 'Limits and sizes',
      description:
        '`max`: at that many tags the field takes no more typing; [[backspace]] still takes the last one. `clearable` adds a button that removes them all. `size` as on every field: `sm` for a toolbar.',
      alignTop: true,
      items: [
        {
          props: {
            modelValue: ['Anna', 'Ben', 'Chloe'],
            max: 3,
            ariaLabel: 'Reviewers',
          },
          label: 'max 3, full',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: ['Lisbon', 'Oslo'],
            clearable: true,
            size: 'sm',
            ariaLabel: 'Cities',
          },
          label: 'clearable, sm',
          context: { style: 'display: block; width: 240px' },
        },
        {
          props: {
            modelValue: ['Lisbon', 'Oslo'],
            size: 'lg',
            ariaLabel: 'Cities',
          },
          label: 'lg',
          context: { style: BOX },
        },
      ],
    },
  ],
};
