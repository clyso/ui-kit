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
    'One value, or several, from a list the app supplies. Not the native select, which cannot style its list or filter it: the field is the input’s box, token for token, and the list hangs under it. A tick and weight mark the picked row; a rule at its left marks the keyboard cursor. With the focus in the field, [[down]] or [[up]] opens the list, the arrows walk it, [[enter]] picks, [[esc]] closes, and typing a label’s first letters goes to it. A few options that need comparing are radios.',
  component: CSelect,
  playgroundStyle: 'width: 280px',
  playgroundProps: {
    options: CITIES,
    modelValue: 'frankfurt',
    placeholder: 'Choose a city',
    label: 'Data location',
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
            label: 'City',
          },
          label: 'empty',
          context: { style: BOX },
        },
        {
          props: { options: CITIES, modelValue: 'frankfurt', label: 'City' },
          label: 'picked',
          context: { style: BOX },
        },
        {
          props: {
            options: CITIES,
            placeholder: 'Choose a city',
            invalid: true,
            label: 'City',
          },
          label: 'invalid',
          context: { style: BOX },
        },
        {
          props: {
            options: CITIES,
            modelValue: 'frankfurt',
            disabled: true,
            label: 'City',
          },
          label: 'disabled',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Clear and filter',
      description:
        '`clearable`: point at the field, or tab into it, and the chevron gives its place to a clear button; on a touch screen the button stays. `filterable`: the field itself takes the typing, so the list has no second search box. Type `sto` to find Stockholm; [[esc]] gives the picked value back.',
      items: [
        {
          props: {
            options: CITIES,
            modelValue: 'frankfurt',
            clearable: true,
            placeholder: 'Any city',
            label: 'City',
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
            label: 'City',
          },
          label: 'filterable, clearable',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Several values',
      description:
        '`multiple`: `v-model` is an array and each pick is a token in the field, which grows to hold them. The list stays open while you pick; [[enter]], or [[space]] before you type, toggles the row. Type to narrow the list. [[backspace]] on an empty filter takes the last token; [[left]] walks back into the tokens, where [[backspace]] or [[delete]] takes the one under the cursor. The clear button takes them all. `maxTagCount` keeps a toolbar filter to one line; hovering the `+N more` count names the rest.',
      alignTop: true,
      items: [
        {
          props: {
            options: PEOPLE,
            modelValue: ['anna', 'david'],
            multiple: true,
            clearable: true,
            placeholder: 'Add a reviewer',
            label: 'Reviewers',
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
            label: 'Assignee',
          },
          label: 'maxTagCount 1, sm',
          context: { style: 'display: block; width: 240px' },
        },
      ],
    },
    {
      title: 'A value not in the list',
      description:
        '`allowCreate`: what is typed heads the list as a row with a plus, for a value the list may not hold, such as the address of someone outside the team. A match keeps the cursor, so [[enter]] after `an` picks Anna; [[up]] reaches the typed row. With `multiple` the typed value becomes a token.',
      alignTop: true,
      items: [
        {
          props: {
            options: PEOPLE,
            allowCreate: true,
            clearable: true,
            placeholder: 'A teammate, or an email',
            label: 'Owner',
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
            label: 'Send the report to',
          },
          label: 'allowCreate, multiple',
          context: { style: WIDE },
        },
      ],
    },
    {
      title: 'Icons',
      description:
        'An option’s `icon` stands before its label. The picked row takes the accent in its text, its icon and its tick, as in a menu and the command palette.',
      items: [
        {
          props: {
            options: STORAGE,
            modelValue: 'disk-ssd',
            label: 'Storage',
          },
          label: 'icon',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Text at the row’s end',
      description:
        'An option’s `description` is grey text at its row’s end, for what tells like rows apart: a city’s country, a person’s team. The field shows only the label. A `filterable` select matches it too: type `swe` to find Stockholm.',
      items: [
        {
          props: {
            options: CITIES_IN_COUNTRIES,
            modelValue: 'frankfurt',
            filterable: true,
            label: 'City',
          },
          label: 'description, filterable',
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
            placeholder: 'Choose a city',
            label: 'City',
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
            label: 'City',
          },
          label: 'sm · 30',
          context: { style: 'display: block; width: 180px' },
        },
        {
          props: { options: CITIES, modelValue: 'frankfurt', label: 'City' },
          label: 'md · 36',
          context: { style: 'display: block; width: 200px' },
        },
        {
          props: {
            options: CITIES,
            modelValue: 'frankfurt',
            size: 'lg',
            label: 'City',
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
