import { CDateTimePicker } from '../../src';
import DateMaintenance from './live/DateMaintenance.vue';
import dateMaintenanceSource from './live/DateMaintenance.vue?raw';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 220px';

export const cDateTimePickerDemo: ComponentDemo = {
  name: 'CDateTimePicker',
  summary:
    'A day, a time of day, both, or a range, as ISO text: `2026-09-24`, `14:00`, `2026-09-24T14:00`, `[start, end]`; `type` picks which. A value can always be typed; the panel under the field only speeds that up. The month and the year in the panel’s head open a page of twelve. Arrows move by a day, [[pageup]] and [[pagedown]] by a month (with [[shift]] a year), [[home]] and [[end]] to the week’s ends, [[esc]] closes and gives the value back. [[down]] in the field opens the panel with the keyboard in it.',
  component: CDateTimePicker,
  playgroundStyle: 'width: 240px',
  playgroundProps: { modelValue: '2026-09-24', ariaLabel: 'Date' },
  examples: [
    {
      title: 'Three modes',
      description:
        '`type`: `date` is set by one press on a day; `time` by one on a time; `datetime` takes both and waits for Confirm. `clearable` adds a × that empties the field while it has a value. Times are UTC; with `utc` off, Today and Now are taken in the browser’s zone.',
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
            modelValue: '2026-09-24T14:00',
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
        '`format` changes how the field shows and reads the value; the `v-model` stays ISO, and ISO can always be typed. `iso` by default; `locale` writes the locale’s numbers; a pattern takes the tokens `YYYY`, `MMMM` and `MMM` (the month’s name in the `locale`), `MM`, `M`, `DD`, `D`, `HH`, `H`, `hh`, `h`, `mm`, `A`, and `[text]` as it is. A month can be typed by its name or its first letters: `24 sep 2026`. The panel follows the text, showing a day picked as soon as it is one.',
      alignTop: true,
      items: [
        {
          props: { modelValue: '2026-09-24', ariaLabel: 'Date' },
          label: 'iso',
          context: { style: BOX },
        },
        {
          props: { modelValue: '2026-09-24', format: 'locale', label: 'Date' },
          label: 'locale',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: '2026-09-24',
            format: 'locale',
            ariaLabel: 'Date',
          },
          label: 'D MMM YYYY',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: '2026-09-24',
            format: 'D MMMM YYYY',
            locale: 'ru',
            label: 'Дата',
          },
          label: 'D MMMM YYYY, ru',
          context: { style: BOX },
        },
        {
          props: {
            type: 'datetime',
            modelValue: '2026-09-24T14:00',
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
        '`mask` shows the pattern behind the field as you type, and the digits fill its places: the separators come in by themselves, never typed. [[backspace]] over a separator takes the digit before it. A digit can be fixed in the middle; pasted ISO is rewritten in the format. It works with fixed-width numbers only (`YYYY`, `MM`, `DD`, `HH`, `mm`); with a month’s name or AM and PM it does nothing.',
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
        '`inputReadOnly`: the field takes no typing, so a value comes from the panel only and a phone shows no keyboard. A press, [[enter]] or [[space]] opens the panel. `clearable` still clears.',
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
        '`daterange`: one field with two halves, each typeable, and two months side by side. The first press sets the start, the second the end and closes the panel; a press before the start moves the start. The foot counts the days. `datetimerange` adds From and To times in the foot and waits for Confirm; an empty start time is 00:00, an empty end 23:59.',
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
            modelValue: ['2026-09-08T14:00', '2026-09-15T16:30'],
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
        '`min`, `max` and `disabledDate` decide what can be picked: past days and weekends here. Typed text that is not a value, or not one that may be picked, marks the field and is not taken.',
      live: { component: DateMaintenance, source: dateMaintenanceSource },
      items: [],
    },
    {
      title: 'Steps, weeks and touch',
      description:
        '`timeStep` sets the minutes between listed times; any minute can still be typed. `firstDayOfWeek` 0 starts the week on Sunday. `size="touch"` makes the cells big enough for a finger; a touch screen gets them anyway.',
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
