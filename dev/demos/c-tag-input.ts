import { CTagInput } from '../../src';
import TagLabels from './live/TagLabels.vue';
import tagLabelsSource from './live/TagLabels.vue?raw';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 320px';

export const cTagInputDemo: ComponentDemo = {
  name: 'CTagInput',
  summary:
    'A tag input lets the user type a list of short values. Each value becomes a tag (a small chip) in the field, and there is no list to pick from. Use it when the values are not a known set, such as bucket labels or an allow-list of addresses; when they are, use `CSelect` with `multiple`. `v-model` holds the list of tags. Only [[enter]] turns the typed text into a tag: a comma, [[tab]] or a paste does not. A click elsewhere keeps the half-typed text in the field. [[left]] moves back into the tags, and screen readers name each one; there, [[backspace]] or [[delete]] removes the tag under the cursor.',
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
        'A tag input can be empty or hold tags. `invalid` is for a tag input outside a `CField`. In a `readonly` one, the tags can be focused and copied but not changed. A `disabled` one cannot take focus.',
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
      title: 'Checking a tag before it is added',
      description:
        '`validate` checks the text when the user presses [[enter]]. A refused tag stays in the field as text so that the user can fix it, and its message goes to `v-model:error`, which the `CField` shows. The message disappears as soon as the text is right. A tag that is already in the list is refused in the same way, with the message from `duplicateMessage`. Try `owner platform`, then `team:billing`.',
      live: { component: TagLabels, source: tagLabelsSource },
      items: [],
    },
    {
      title: 'Limits and sizes',
      description:
        'With `max`, the field stops taking typing once it holds that many tags; [[backspace]] still removes the last one. `clearable` adds a button that removes all the tags. `size` works as on every other field; use `sm` in a toolbar.',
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
