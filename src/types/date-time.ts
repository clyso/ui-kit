/**
 * What a date and time picker picks: a day, a time of day, both, or a
 * range of days with or without times (Element's and naive's names).
 */
export type DateTimeType =
  'date' | 'time' | 'datetime' | 'daterange' | 'datetimerange';

/** A range's two ends as ISO text, start first. */
export type DateTimeRange = [start: string, end: string];

/** The words a date and time picker shows or reads out, for translation. */
export interface DateTimeLabels {
  /** The head's left arrow on the days. */
  previousMonth: string;
  /** The head's right arrow on the days. */
  nextMonth: string;
  /** The left arrow on the month page. */
  previousYear: string;
  /** The right arrow on the month page. */
  nextYear: string;
  /** The left arrow on the year page. */
  previousYears: string;
  /** The right arrow on the year page. */
  nextYears: string;
  /** Read before the month's name in the head, which opens the month page. */
  chooseMonth: string;
  /** Read before the year in the head, which opens the year page. */
  chooseYear: string;
  /** The year page's title, back to the days. */
  backToDays: string;
  /** The foot's left button: today, or this minute. */
  now: string;
  /** The × at the end of a range field. */
  clear: string;
  /** The foot's right button when a value takes two picks. */
  confirm: string;
  /** Accessible name of the panel. */
  dialog: string;
  /** Accessible name of the panel when it picks a time only. */
  timeDialog: string;
  /** Heading of the time list and note by the range's times: the zone. */
  time: string;
  /** A range field's first half. */
  startDate: string;
  /** A range field's second half. */
  endDate: string;
  /** The foot of a range while its start is picked. */
  pickStart: string;
  /** The foot of a range while its end is picked. */
  pickEnd: string;
  /** Before a range's start time in the foot. */
  from: string;
  /** Before a range's end time in the foot. */
  to: string;
  /** Accessible name of a range's start time. */
  startTime: string;
  /** Accessible name of a range's end time. */
  endTime: string;
  /** The foot of a picked range: how many days it holds, ends counted. */
  days: (count: number) => string;
}
