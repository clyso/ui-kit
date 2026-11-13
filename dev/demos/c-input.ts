import { h } from 'vue';
import { CInput, CKbd } from '../../src';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 280px';

export const cInputDemo: ComponentDemo = {
  name: 'CInput',
  summary:
    'One line of text. The input owns the box and what sits inside it: the value, the placeholder, an icon or short text at either end, a clear or reveal button. The label above and the hint or error below belong to the `CField` around it. Search and password are this input with its ends filled in, not components of their own; numbers have their own input.',
  component: CInput,
  playgroundStyle: 'width: 320px',
  playgroundProps: {
    placeholder: 'prod-eu-central-1',
    label: 'Cluster name',
  },
  examples: [
    {
      title: 'States',
      description:
        'The placeholder is an example value, not an instruction. `invalid` draws the red frame for an input outside a field; inside one, the field’s `error` does it. `readonly` can still be focused and copied.',
      items: [
        {
          props: { placeholder: 'prod-eu-central-1', label: 'Default' },
          label: 'default',
          context: { style: BOX },
        },
        {
          props: { modelValue: 'mcb-prod-eu-central', label: 'Filled' },
          label: 'filled',
          context: { style: BOX },
        },
        {
          props: { modelValue: 'MCB Prod', invalid: true, label: 'Error' },
          label: 'invalid',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: 'AKIA5T7NQ2X9PLRMQVW8',
            readonly: true,
            label: 'Access key',
          },
          label: 'readonly',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: 'locked.example.io',
            disabled: true,
            label: 'Disabled',
          },
          label: 'disabled',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'At either end',
      description:
        'An `icon` at the start; short text in the `prefix` or `suffix` slot, inert and never looking pressable. `clearable` adds a button that empties the field while it has a value.',
      items: [
        {
          props: {
            icon: 'server',
            modelValue: 'rgw.eu-central.example.io',
            label: 'Endpoint',
          },
          label: 'icon="server"',
          context: { style: BOX },
        },
        {
          props: { modelValue: 'mcb-prod.example.io', label: 'Host' },
          slotText: { prefix: 'https://' },
          label: '#prefix',
          context: { style: BOX },
        },
        {
          props: { modelValue: '512', label: 'Quota' },
          slotText: { suffix: 'GB' },
          label: '#suffix',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: 'mcb-prod-eu-central',
            clearable: true,
            label: 'Cluster name',
          },
          label: 'clearable',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Search',
      description:
        '`type="search"` draws the magnifier itself. Add `clearable` for a search that filters as you type; one that submits on [[enter]] often goes without. A shortcut hint at the end is inert text.',
      items: [
        {
          props: {
            type: 'search',
            clearable: true,
            placeholder: 'Search clusters, buckets, ops…',
            label: 'Search',
          },
          context: { style: BOX },
        },
        {
          props: {
            type: 'search',
            placeholder: 'Search clusters, buckets, ops…',
            label: 'Search',
          },
          slotContent: {
            suffix: {
              render: () => h(CKbd, { keys: 'mod+k' }),
              code: '<CKbd keys="mod+k" />',
            },
          },
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Password and a check in progress',
      description:
        '`type="password"` adds the button that shows and hides the value. `loading` puts a spinner at the end while the value is checked, say on blur; typing goes on.',
      items: [
        {
          props: {
            type: 'password',
            modelValue: 'correct-horse-battery',
            label: 'Secret key',
          },
          label: 'type="password"',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: 'mcb-prod-eu-central',
            loading: true,
            label: 'Cluster name',
          },
          label: 'loading',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Sizes',
      description:
        '`md` follows the density. `sm` for a filter in a toolbar or a field in a table row, `lg` for a prominent single field, `touch` where a finger is the input.',
      items: [
        {
          props: { size: 'sm', placeholder: 'prod-eu-central-1', label: 'sm' },
          label: 'sm · 30',
          context: { style: BOX },
        },
        {
          props: { size: 'md', placeholder: 'prod-eu-central-1', label: 'md' },
          label: 'md · density',
          context: { style: BOX },
        },
        {
          props: { size: 'lg', placeholder: 'prod-eu-central-1', label: 'lg' },
          label: 'lg · 44',
          context: { style: BOX },
        },
        {
          props: {
            size: 'touch',
            placeholder: 'prod-eu-central-1',
            label: 'touch',
          },
          label: 'touch · 44+',
          context: { style: BOX },
        },
      ],
    },
  ],
};
