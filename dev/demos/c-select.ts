import { CSelect } from '../../src';
import ClusterSelect from './live/ClusterSelect.vue';
import clusterSelectSource from './live/ClusterSelect.vue?raw';
import RegionField from './live/RegionField.vue';
import regionFieldSource from './live/RegionField.vue?raw';
import { CITIES, CITIES_IN_COUNTRIES, PEOPLE, STORAGE } from './select-data';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 260px';
const WIDE = 'display: block; width: 320px';

export const cSelectDemo: ComponentDemo = {
  name: 'CSelect',
  summary:
    'One value, or several, from a list the app supplies in `options`; `v-model` is the picked value. With the focus in the field, [[down]] or [[up]] opens the list, the arrows walk it, [[enter]] picks, [[esc]] closes, and typing a label’s first letters goes to it. For a few options that need comparing, use `CRadioGroup`.',
  component: CSelect,
  playgroundStyle: 'width: 280px',
  playgroundProps: {
    options: CITIES,
    modelValue: 'frankfurt',
    placeholder: 'Choose a city',
    ariaLabel: 'Data location',
  },
  examples: [
    {
      title: 'States',
      description:
        'Empty, picked, `invalid` for a select outside a field, and `disabled`. In the list São Paulo is a `disabled` option.',
      items: [
        {
          props: {
            options: CITIES,
            placeholder: 'Choose a city',
            ariaLabel: 'City',
          },
          label: 'empty',
          context: { style: BOX },
        },
        {
          props: {
            options: CITIES,
            modelValue: 'frankfurt',
            ariaLabel: 'City',
          },
          label: 'picked',
          context: { style: BOX },
        },
        {
          props: {
            options: CITIES,
            placeholder: 'Choose a city',
            invalid: true,
            ariaLabel: 'City',
          },
          label: 'invalid',
          context: { style: BOX },
        },
        {
          props: {
            options: CITIES,
            modelValue: 'frankfurt',
            disabled: true,
            ariaLabel: 'City',
          },
          label: 'disabled',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Clear and filter',
      description:
        '`clearable`: point at the field, or tab into it, and a clear button shows. `filterable`: type in the field to narrow the list. Type `sto` to find Stockholm; [[esc]] gives the picked value back.',
      items: [
        {
          props: {
            options: CITIES,
            modelValue: 'frankfurt',
            clearable: true,
            placeholder: 'Any city',
            ariaLabel: 'City',
          },
          label: 'clearable',
          context: { style: BOX },
        },
        {
          props: {
            options: CITIES,
            modelValue: 'frankfurt',
            filterable: true,
            clearable: true,
            placeholder: 'Any city',
            ariaLabel: 'City',
          },
          label: 'filterable, clearable',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Several values',
      description:
        '`multiple`: `v-model` is an array and each pick is a token in the field. The list stays open while you pick; [[enter]], or [[space]] before you type, toggles the row. Type to narrow the list. [[backspace]] on an empty filter takes the last token; [[left]] walks back into the tokens, where [[backspace]] or [[delete]] takes the one under the cursor. The clear button takes them all. `maxTagCount` keeps a toolbar filter to one line; hovering the `+N more` count names the rest.',
      alignTop: true,
      items: [
        {
          props: {
            options: PEOPLE,
            modelValue: ['anna', 'david'],
            multiple: true,
            clearable: true,
            placeholder: 'Add a reviewer',
            ariaLabel: 'Reviewers',
          },
          label: 'multiple, clearable',
          context: { style: WIDE },
        },
        {
          props: {
            options: PEOPLE,
            modelValue: ['anna', 'ben', 'chloe', 'elena'],
            multiple: true,
            maxTagCount: 1,
            clearable: true,
            size: 'sm',
            placeholder: 'Anyone',
            ariaLabel: 'Assignee',
          },
          label: 'maxTagCount 1, sm',
          context: { style: 'display: block; width: 240px' },
        },
      ],
    },
    {
      title: 'A value not in the list',
      description:
        '`allowCreate`: what is typed heads the list as a new row, for a value the list may not hold, such as the address of someone outside the team. A match keeps the cursor, so [[enter]] after `an` picks Anna; [[up]] reaches the typed row. With `multiple` the typed value becomes a token.',
      alignTop: true,
      items: [
        {
          props: {
            options: PEOPLE,
            allowCreate: true,
            clearable: true,
            placeholder: 'A teammate, or an email',
            ariaLabel: 'Owner',
          },
          label: 'allowCreate',
          context: { style: WIDE },
        },
        {
          props: {
            options: PEOPLE,
            modelValue: ['anna', 'ops@example.com'],
            allowCreate: true,
            multiple: true,
            placeholder: 'Teammates, or emails',
            ariaLabel: 'Send the report to',
          },
          label: 'allowCreate, multiple',
          context: { style: WIDE },
        },
      ],
    },
    {
      title: 'Icons',
      description: 'An option’s `icon` stands before its label.',
      items: [
        {
          props: {
            options: STORAGE,
            modelValue: 'disk-ssd',
            ariaLabel: 'Storage',
          },
          label: 'icon',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Text at the row’s end',
      description:
        'An option’s `description` goes at its row’s end, for what tells like rows apart: a city’s country, a person’s team. The field shows only the label. A `filterable` select matches it too: type `swe` to find Stockholm.',
      items: [
        {
          props: {
            options: CITIES_IN_COUNTRIES,
            modelValue: 'frankfurt',
            filterable: true,
            ariaLabel: 'City',
          },
          label: 'description, filterable',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Loading',
      description:
        '`loading` while the options are on their way: the field shows a spinner and the open list says so. The `loading` slot names what is coming.',
      items: [
        {
          props: {
            options: [],
            loading: true,
            placeholder: 'Choose a city',
            ariaLabel: 'City',
          },
          slotText: { loading: 'Loading cities…' },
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
            options: CITIES,
            modelValue: 'frankfurt',
            size: 'sm',
            ariaLabel: 'City',
          },
          label: 'sm · 30',
          context: { style: 'display: block; width: 180px' },
        },
        {
          props: {
            options: CITIES,
            modelValue: 'frankfurt',
            ariaLabel: 'City',
          },
          label: 'md · 36',
          context: { style: 'display: block; width: 200px' },
        },
        {
          props: {
            options: CITIES,
            modelValue: 'frankfurt',
            size: 'lg',
            ariaLabel: 'City',
          },
          label: 'lg · 44',
          context: { style: 'display: block; width: 220px' },
        },
      ],
    },
    {
      title: 'In a field',
      description:
        'The field’s label names the select and its hint describes it. Press Create bucket with no city: the error takes the hint’s place.',
      items: [],
      live: { component: RegionField, source: regionFieldSource },
    },
    {
      title: 'A row of your own',
      description:
        'The `option` slot draws a row: here a cluster’s health before its name. The field shows the label.',
      items: [],
      live: { component: ClusterSelect, source: clusterSelectSource },
    },
  ],
};
