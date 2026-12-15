import { CDateTimePicker } from '../../src';
import DateMaintenance from './live/DateMaintenance.vue';
import dateMaintenanceSource from './live/DateMaintenance.vue?raw';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 220px';

export const cDateTimePickerDemo: ComponentDemo = {
  name: 'CDateTimePicker',
  summary:
    'A date and time picker lets the user enter a day, a time of day, both, or a range of days. The user can always type the value; the calendar panel that opens below the field only makes picking faster. `type` sets what is picked. `v-model` holds the value as ISO text: `2026-09-24`, `14:00`, `2026-09-24T14:00Z`, or `[start, end]` for a range. In the panel’s header, clicking the month or the year opens a page of twelve months or twelve years. The arrow keys move by a day, [[pageup]] and [[pagedown]] by a month (by a year with [[shift]]), and [[home]] and [[end]] to the start and end of the week. [[esc]] closes the panel and brings the old value back. [[down]] in the field opens the panel and moves the keyboard focus into it.',
  component: CDateTimePicker,
  playgroundStyle: 'width: 240px',
  playgroundProps: { modelValue: '2026-09-24', ariaLabel: 'Date' },
  examples: [
    {
      title: 'Three modes',
      description:
        'With `type="date"`, one press on a day sets the value; with `time`, one press on a time. `datetime` needs both a day and a time, and waits for the user to press Confirm. `clearable` adds a × button that empties the field while it has a value. Times are in UTC, and a date with a time ends in `Z` (`2026-09-24T14:00Z`), the form that `new Date()` and `CTime` read. A value given without `Z` is read as UTC too. With `utc` off, Today and Now use the browser’s time zone, and the value has no zone.',
      alignTop: true,
      items: [
        {
          props: {
            modelValue: '2026-09-24',
            clearable: true,
            ariaLabel: 'Date',
          },
          label: 'date, clearable',
          context: { style: BOX },
        },
        {
          props: { type: 'time', modelValue: '14:00', ariaLabel: 'Time' },
          label: 'time',
          context: { style: BOX },
        },
        {
          props: {
            type: 'datetime',
            modelValue: '2026-09-24T14:00Z',
            ariaLabel: 'Date and time',
          },
          label: 'datetime',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: '2026-09-24',
            disabled: true,
            ariaLabel: 'Date',
          },
          label: 'disabled',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Formats',
      description:
        '`format` changes how the field shows and reads the value; `v-model` stays in ISO, and the user can always type ISO too. The default is `iso`. `locale` writes the date as is usual in the `locale`. A pattern can use the tokens `YYYY`, `MMMM` and `MMM` (the month’s name in the `locale`), `MM`, `M`, `DD`, `D`, `HH`, `H`, `hh`, `h`, `mm` and `A`; text in brackets, `[text]`, is shown as it is. The user can type a month by its name or its first letters: `24 sep 2026`. The panel follows the typed text and shows a day as picked as soon as the text is a full date.',
      alignTop: true,
      items: [
        {
          props: { modelValue: '2026-09-24', ariaLabel: 'Date' },
          label: 'iso',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: '2026-09-24',
            format: 'locale',
            ariaLabel: 'Date',
          },
          label: 'locale',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: '2026-09-24',
            format: 'D MMM YYYY',
            ariaLabel: 'Date',
          },
          label: 'D MMM YYYY',
          context: { style: BOX },
        },
        {
          props: {
            type: 'datetime',
            modelValue: '2026-09-24T14:00Z',
            format: 'MMM D, YYYY h:mm A',
            locale: 'en-US',
            ariaLabel: 'Date and time',
          },
          label: 'MMM D, YYYY h:mm A, en-US',
          context: { style: 'display: block; width: 260px' },
        },
        {
          props: {
            type: 'daterange',
            modelValue: ['2026-09-08', '2026-09-15'],
            format: 'D MMM YYYY',
            ariaLabel: 'Period',
          },
          label: 'daterange, D MMM YYYY',
        },
      ],
    },
    {
      title: 'Mask',
      description:
        'With `mask`, the field shows the whole pattern while you type, and each digit fills the next place in it. The separators appear by themselves and are never typed. [[backspace]] over a separator removes the digit before it. You can correct a digit in the middle, and pasted ISO text is rewritten in the format. The mask works only with fixed-width numbers (`YYYY`, `MM`, `DD`, `HH`, `mm`); with a month’s name or with AM and PM, it does nothing.',
      alignTop: true,
      items: [
        {
          props: {
            format: 'DD.MM.YYYY',
            mask: true,
            ariaLabel: 'Date',
          },
          label: 'DD.MM.YYYY',
          context: { style: BOX },
        },
        {
          props: { mask: true, ariaLabel: 'Date' },
          label: 'iso',
          context: { style: BOX },
        },
        {
          props: { type: 'datetime', mask: true, ariaLabel: 'Date and time' },
          label: 'iso datetime',
          context: { style: BOX },
        },
        {
          props: {
            type: 'daterange',
            format: 'DD.MM.YYYY',
            mask: true,
            ariaLabel: 'Period',
          },
          label: 'daterange, DD.MM.YYYY',
        },
      ],
    },
    {
      title: 'Picked, not typed',
      description:
        'With `inputReadOnly`, the field does not take typing: the value comes only from the panel, and a phone shows no keyboard. A press, [[enter]] or [[space]] opens the panel. The `clearable` button still works.',
      alignTop: true,
      items: [
        {
          props: {
            modelValue: '2026-09-24',
            inputReadOnly: true,
            clearable: true,
            ariaLabel: 'Date',
          },
          label: 'date',
          context: { style: BOX },
        },
        {
          props: {
            type: 'daterange',
            modelValue: ['2026-09-08', '2026-09-15'],
            inputReadOnly: true,
            ariaLabel: 'Period',
          },
          label: 'daterange',
        },
      ],
    },
    {
      title: 'A range',
      description:
        'With `type="daterange"`, the field has two halves, and the user can type in each of them. The panel shows two months side by side. The first press sets the start and the second press sets the end and closes the panel; a press on a day before the start moves the start instead. The footer of the panel shows the number of days. `datetimerange` adds From and To times in the footer and waits for Confirm. An empty start time means 00:00, and an empty end time means 23:59.',
      alignTop: true,
      items: [
        {
          props: {
            type: 'daterange',
            modelValue: ['2026-09-08', '2026-09-15'],
            clearable: true,
            ariaLabel: 'Period',
          },
          label: 'daterange',
        },
        {
          props: {
            type: 'datetimerange',
            modelValue: ['2026-09-08T14:00Z', '2026-09-15T16:30Z'],
            clearable: true,
            ariaLabel: 'Period',
          },
          label: 'datetimerange',
        },
      ],
    },
    {
      title: 'In a form',
      description:
        '`min`, `max` and `disabledDate` decide which days can be picked; here, past days and weekends cannot. When the typed text is not a date, or is a date that cannot be picked, the field shows an error and the value is not taken.',
      live: { component: DateMaintenance, source: dateMaintenanceSource },
      items: [],
    },
    {
      title: 'Steps, weeks and touch',
      description:
        '`timeStep` sets the minutes between the times in the list; the user can still type any minute. `firstDayOfWeek` set to 0 starts the week on Sunday. `size="touch"` makes the calendar cells big enough for a finger; a touch screen gets big cells in any case.',
      alignTop: true,
      items: [
        {
          props: { type: 'time', timeStep: 15, ariaLabel: 'Time' },
          label: 'timeStep 15',
          context: { style: BOX },
        },
        {
          props: { firstDayOfWeek: 0, ariaLabel: 'Date' },
          label: 'firstDayOfWeek 0',
          context: { style: BOX },
        },
        {
          props: { size: 'touch', ariaLabel: 'Date' },
          label: 'touch',
          context: { style: BOX },
        },
      ],
    },
  ],
};
