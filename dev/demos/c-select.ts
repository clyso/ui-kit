import { CSelect } from '../../src';
import ClusterSelect from './live/ClusterSelect.vue';
import clusterSelectSource from './live/ClusterSelect.vue?raw';
import RegionField from './live/RegionField.vue';
import regionFieldSource from './live/RegionField.vue?raw';
import { REGIONS } from './regions';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 260px';

export const cSelectDemo: ComponentDemo = {
  name: 'CSelect',
  summary:
    'One value from a list the app supplies. Not the native select, which cannot style its list or filter it: the field is the input’s box, token for token, and the list hangs under it. A tick and weight mark the picked row; a rule at its left marks the keyboard cursor. With the focus in the field, ↓ or ↑ opens the list, the arrows walk it, Enter picks, Esc closes, and typing a label’s first letters goes to it. A few options that need comparing are radios.',
  component: CSelect,
  playgroundStyle: 'width: 280px',
  playgroundProps: {
    options: REGIONS,
    modelValue: 'eu-central-1',
    placeholder: 'Select a region',
    label: 'Region',
  },
  examples: [
    {
      title: 'States',
      description:
        'Empty, picked, `invalid` for a select outside a field, and `disabled`.',
      items: [
        {
          props: {
            options: REGIONS,
            placeholder: 'Select a region',
            label: 'Region',
          },
          label: 'empty',
          context: { style: BOX },
        },
        {
          props: {
            options: REGIONS,
            modelValue: 'eu-central-1',
            label: 'Region',
          },
          label: 'picked',
          context: { style: BOX },
        },
        {
          props: {
            options: REGIONS,
            placeholder: 'Select a region',
            invalid: true,
            label: 'Region',
          },
          label: 'invalid',
          context: { style: BOX },
        },
        {
          props: {
            options: REGIONS,
            modelValue: 'eu-central-1',
            disabled: true,
            label: 'Region',
          },
          label: 'disabled',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Clear and filter',
      description:
        '`clearable`: point at the field, or tab into it, and the chevron gives its place to a clear button; on a touch screen the button stays. `filterable`: the field itself takes the typing, so the list has no second search box. Type `lon` to find London; Esc gives the picked value back.',
      items: [
        {
          props: {
            options: REGIONS,
            modelValue: 'eu-central-1',
            clearable: true,
            placeholder: 'Every region',
            label: 'Region',
          },
          label: 'clearable',
          context: { style: BOX },
        },
        {
          props: {
            options: REGIONS,
            modelValue: 'eu-central-1',
            filterable: true,
            clearable: true,
            placeholder: 'Every region',
            label: 'Region',
          },
          label: 'filterable, clearable',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Loading',
      description:
        'While the options are on their way, a spinner holds the chevron’s place and the open list says so. The `loading` slot names what is coming.',
      items: [
        {
          props: {
            options: [],
            loading: true,
            placeholder: 'Select a region',
            label: 'Region',
          },
          slotText: { loading: 'Loading regions…' },
          label: 'loading, #loading',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Sizes',
      description:
        'The input’s sizes: `sm` for a filter in a toolbar, `md` follows the density, `lg` for a prominent field, `touch` where a finger is the input.',
      items: [
        {
          props: {
            options: REGIONS,
            modelValue: 'eu-central-1',
            size: 'sm',
            label: 'Region',
          },
          label: 'sm · 30',
          context: { style: 'display: block; width: 180px' },
        },
        {
          props: {
            options: REGIONS,
            modelValue: 'eu-central-1',
            label: 'Region',
          },
          label: 'md · 36',
          context: { style: 'display: block; width: 200px' },
        },
        {
          props: {
            options: REGIONS,
            modelValue: 'eu-central-1',
            size: 'lg',
            label: 'Region',
          },
          label: 'lg · 44',
          context: { style: 'display: block; width: 220px' },
        },
      ],
    },
    {
      title: 'In a field',
      description:
        'The field’s label names the select and its hint describes it. Press Create bucket with no region: the error takes the hint’s place.',
      items: [],
      live: { component: RegionField, source: regionFieldSource },
    },
    {
      title: 'A row of your own',
      description:
        'The `option` slot draws a row: here a cluster’s state before its name. The field shows the label.',
      items: [],
      live: { component: ClusterSelect, source: clusterSelectSource },
    },
  ],
};
