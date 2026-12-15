import { h } from 'vue';
import { CInput, CKbd } from '../../src';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 280px';

export const cInputDemo: ComponentDemo = {
  name: 'CInput',
  summary:
    'An input is a box where the user types one line of text, such as a name, an address or a search query. Bind the text with `v-model`. The box can also show a placeholder, an `icon` or short text at either end, and a button that clears the value or reveals a password. Wrap the input in a `CField` to give it a label above and a hint or an error below. Search and password fields are `type`s of this input; for a number, use `CInputNumber`, and for several lines, `CTextarea`. An attribute that has no prop (`autocomplete`, `name`, `maxlength`) goes to the native `<input>`, while `class` and `style` go to the box around it.',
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
        'Use the placeholder for an example value, not for an instruction. `invalid` draws a red frame for an input outside a `CField`; inside a field, the field’s `error` does this. A `readonly` input cannot be edited, but the user can still focus it and copy its value.',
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
      title: 'Icons, prefix, suffix and a clear button',
      description:
        'Set `icon` to show an icon at the start. Put short text in the `prefix` or `suffix` slot; this text cannot be clicked. `clearable` adds a button that empties the field while it has a value. The space for the button is kept while the field is empty, so the text does not jump when you start typing.',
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
        'With `type="search"`, the input draws the magnifier icon itself. Add `clearable` to a search that filters as the user types; a search that runs on [[enter]] often does without it. A keyboard shortcut hint at the end is plain text that cannot be clicked.',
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
      title: 'Password, and a check in progress',
      description:
        '`type="password"` adds a button that shows and hides the value. `loading` shows a spinner at the end while the value is being checked, for example after the user leaves the field. The user can keep typing meanwhile.',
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
        '`md` follows the density. Use `sm` for a filter in a toolbar or a field in a table row, `lg` for a single prominent field, and `touch` where the user taps with a finger.',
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
