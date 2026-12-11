import { h } from 'vue';
import { CInput, CKbd } from '../../src';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 280px';

export const cInputDemo: ComponentDemo = {
  name: 'CInput',
  summary:
    'One line of text: the value, the placeholder, an `icon` or short text at either end, a clear or reveal button. The label above and the hint or error below come from the `CField` around it. Search and password are `type`s of this input; a number takes `CInputNumber`. An attribute it has no prop for (`autocomplete`, `name`, `maxlength`) goes to the native `<input>`; a `class` and a `style` go to the box.',
  component: CInput,
  playgroundStyle: 'width: 320px',
  playgroundProps: {
    placeholder: 'prod-eu-central-1',
    ariaLabel: 'Cluster name',
  },
  examples: [
    {
      title: 'States',
      description:
        'The placeholder is an example value, not an instruction. `invalid` draws the red frame for an input outside a field; inside one, the field’s `error` does it. `readonly` can still be focused and copied.',
      items: [
        {
          props: { placeholder: 'prod-eu-central-1', ariaLabel: 'Default' },
          label: 'default',
          context: { style: BOX },
        },
        {
          props: { modelValue: 'mcb-prod-eu-central', ariaLabel: 'Filled' },
          label: 'filled',
          context: { style: BOX },
        },
        {
          props: { modelValue: 'MCB Prod', invalid: true, ariaLabel: 'Error' },
          label: 'invalid',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: 'AKIA5T7NQ2X9PLRMQVW8',
            readonly: true,
            ariaLabel: 'Access key',
          },
          label: 'readonly',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: 'locked.example.io',
            disabled: true,
            ariaLabel: 'Disabled',
          },
          label: 'disabled',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'At either end',
      description:
        'An `icon` at the start; short text in the `prefix` or `suffix` slot, which is not clickable. `clearable` adds a button that empties the field while it has a value; its place is kept while the field is empty, so the field does not widen as you type.',
      items: [
        {
          props: {
            icon: 'server',
            modelValue: 'rgw.eu-central.example.io',
            ariaLabel: 'Endpoint',
          },
          label: 'icon="server"',
          context: { style: BOX },
        },
        {
          props: { modelValue: 'mcb-prod.example.io', ariaLabel: 'Host' },
          slotText: { prefix: 'https://' },
          label: '#prefix',
          context: { style: BOX },
        },
        {
          props: { modelValue: '512', ariaLabel: 'Quota' },
          slotText: { suffix: 'GB' },
          label: '#suffix',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: 'mcb-prod-eu-central',
            clearable: true,
            ariaLabel: 'Cluster name',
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
            ariaLabel: 'Search',
          },
          context: { style: BOX },
        },
        {
          props: {
            type: 'search',
            placeholder: 'Search clusters, buckets, ops…',
            ariaLabel: 'Search',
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
            ariaLabel: 'Secret key',
          },
          label: 'type="password"',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: 'mcb-prod-eu-central',
            loading: true,
            ariaLabel: 'Cluster name',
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
          props: {
            size: 'sm',
            placeholder: 'prod-eu-central-1',
            ariaLabel: 'sm',
          },
          label: 'sm · 30',
          context: { style: BOX },
        },
        {
          props: {
            size: 'md',
            placeholder: 'prod-eu-central-1',
            ariaLabel: 'md',
          },
          label: 'md · density',
          context: { style: BOX },
        },
        {
          props: {
            size: 'lg',
            placeholder: 'prod-eu-central-1',
            ariaLabel: 'lg',
          },
          label: 'lg · 44',
          context: { style: BOX },
        },
        {
          props: {
            size: 'touch',
            placeholder: 'prod-eu-central-1',
            ariaLabel: 'touch',
          },
          label: 'touch · 44+',
          context: { style: BOX },
        },
      ],
    },
  ],
};
