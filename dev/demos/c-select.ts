import { CSelect } from '../../src';
import ClusterSelect from './live/ClusterSelect.vue';
import OwnerSelect from './live/OwnerSelect.vue';
import ownerSelectSource from './live/OwnerSelect.vue?raw';
import clusterSelectSource from './live/ClusterSelect.vue?raw';
import RegionField from './live/RegionField.vue';
import regionFieldSource from './live/RegionField.vue?raw';
import { CITIES, CITIES_IN_COUNTRIES, PEOPLE, STORAGE } from './select-data';
import type { ComponentDemo } from '../types';
import SelectVirtual from './live/SelectVirtual.vue';
import selectVirtualSource from './live/SelectVirtual.vue?raw';
import SelectRemote from './live/SelectRemote.vue';
import selectRemoteSource from './live/SelectRemote.vue?raw';

const BOX = 'display: block; width: 260px';
const WIDE = 'display: block; width: 320px';

export const cSelectDemo: ComponentDemo = {
  name: 'CSelect',
  summary:
    'A select lets the user pick one value, or several, from a list that opens below the field. Use it when there are too many options to show at once, or when the options need no comparing; for a few options that the user should compare, use `CRadioGroup`. Pass the options in `options`; `v-model` holds the picked value. The list can be filtered by typing, loaded from a server, and can hold thousands of options. With the focus in the field, [[down]] or [[up]] opens the list, the arrow keys move through it, [[enter]] picks the highlighted option, and [[esc]] closes the list. Typing the first letters of a label jumps to that option.',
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
        'A select can be empty, have a picked value, be `invalid` (for a select outside a `CField`), or be `disabled`. In the list, São Paulo is a `disabled` option: it is shown, but the user cannot pick it.',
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
      title: 'Clearing and filtering',
      description:
        'With `clearable`, a clear button appears when you point at the field or move the focus into it. With `filterable`, typing in the field narrows the list. Type `sto` to find Stockholm; [[esc]] brings the picked value back. When nothing matches, the list says so, and screen readers announce it.',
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
        'With `multiple`, `v-model` is an array, and each picked value shows as a token (a small chip) in the field. The list stays open while you pick. [[enter]], or [[space]] before you start typing, picks or unpicks the highlighted row. Type to narrow the list. [[backspace]] in an empty field removes the last token. [[left]] moves back into the tokens, and screen readers name each one; there, [[backspace]] or [[delete]] removes the token under the cursor. The clear button removes all of them. `maxTagCount` keeps a filter in a toolbar to one line; pointing at the `+N more` count lists the hidden values.',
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
        'With `allowCreate`, the typed text appears as a new row at the top of the list, so the user can pick a value that the list does not hold, such as the address of someone outside the team. When an option matches, the highlight stays on it, so [[enter]] after typing `an` picks Anna; press [[up]] to reach the typed row. With `multiple`, the typed value becomes a token.',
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
      description: 'Give an option an `icon` to show it before the label.',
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
      title: 'A picture in place of the icon',
      description:
        'The `icon` slot puts your own picture, here a person’s `CAvatar`, where an option’s icon would stand. The select still draws the label and the description.',
      items: [],
      live: { component: OwnerSelect, source: ownerSelectSource },
    },
    {
      title: 'Text at the end of a row',
      description:
        'An option’s `description` appears at the end of its row. Use it for details that tell similar rows apart, such as a city’s country or a person’s team. The field shows only the label. A `filterable` select searches the description too: type `swe` to find Stockholm.',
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
        'Set `loading` while the options are on their way: the field shows a spinner, and the open list says that it is loading. Use the `loading` slot to name what is coming.',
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
        'The sizes are the same as those of `CInput`: `sm` for a filter in a toolbar, `md` (which follows the density), `lg` for a prominent field, and `touch` where the user taps with a finger.',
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
        {
          props: {
            options: CITIES,
            modelValue: 'frankfurt',
            size: 'touch',
            ariaLabel: 'City',
          },
          label: 'touch · 44',
          context: { style: 'display: block; width: 220px' },
        },
      ],
    },
    {
      title: 'In a form field',
      description:
        'The `CField`’s label names the select, and its hint describes it. Press Create bucket without choosing a city: the error replaces the hint.',
      items: [],
      live: { component: RegionField, source: regionFieldSource },
    },
    {
      title: 'A row of your own',
      description:
        'The `option` slot lets you draw each row yourself; here it adds a cluster’s health before its name. The field still shows only the label.',
      items: [],
      live: { component: ClusterSelect, source: clusterSelectSource },
    },
    {
      title: 'Search on a server',
      description:
        'With `remote`, the user types in the field and the select emits `search` with the text. The app asks its server, passes the answer as `options`, and sets `loading` while it waits. Wait for a pause in the typing before you ask, and use only the answer to the last search. The select does not filter the options itself, and a picked host keeps its label even when the next answer no longer contains it. This works with `multiple` too. Picking a value or closing the list empties the field and emits an empty search; here, the empty search brings back the first hosts.',
      items: [],
      live: { component: SelectRemote, source: selectRemoteSource },
    },
    {
      title: 'Thousands of options',
      description:
        'With `virtual-scroll`, the open list draws only the rows in view, plus a few beyond each edge. Here, 5,000 buckets on five clusters and 5,000 OSDs open at once and scroll smoothly. A group’s heading counts as a row too. The select assumes that every option is as tall as the first ones drawn (this height follows the density), so keep each option to one line, also in the `option` slot. Everything else works over all the options, drawn or not: the arrow keys, [[pageup]] and [[pagedown]], the filter, `multiple` and its tokens, and, on a select without typing, [[home]], [[end]] and jumping by first letters. The highlighted row stays drawn wherever the list is scrolled, and screen readers announce its place in its group, such as “403 of 1,000”.',
      items: [],
      live: { component: SelectVirtual, source: selectVirtualSource },
    },
  ],
};
