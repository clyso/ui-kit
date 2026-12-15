/**
 * What a date and time picker picks: a day, a time of day, both, or a
 * range of days with or without times.
 */
export type DateTimeType =
  'date' | 'time' | 'datetime' | 'daterange' | 'datetimerange';

/** The two ends of a range as ISO text, the start first. */
export type DateTimeRange = [start: string, end: string];

/**
 * The words that a date and time picker shows or reads out, set through its
 * `labels`. Each one replaces the text from the current language.
 */
export interface DateTimeLabels {
  /** The left arrow in the header of the days page. */
  previousMonth: string;
  /** The right arrow in the header of the days page. */
  nextMonth: string;
  /** The left arrow on the months page. */
  previousYear: string;
  /** The right arrow on the months page. */
  nextYear: string;
  /** The left arrow on the years page. */
  previousYears: string;
  /** The right arrow on the years page. */
  nextYears: string;
  /**
   * Read before the month's name in the header; clicking the name opens the
   * months page.
   */
  chooseMonth: string;
  /**
   * Read before the year in the header; clicking the year opens the years page.
   */
  chooseYear: string;
  /** The title of the years page, which leads back to the days. */
  backToDays: string;
  /** The left button in the footer: today, or the current minute. */
  now: string;
  /** The × button at the end of a range field. */
  clear: string;
  /** The right button in the footer, when a value needs two picks. */
  confirm: string;
  /** The name that screen readers announce for the panel. */
  dialog: string;
  /**
   * The name that screen readers announce for the panel when it picks only a
   * time.
   */
  timeDialog: string;
  /**
   * The heading of the time list, and the note beside a range's times: the
   * time zone.
   */
  time: string;
  /** The first half of a range field. */
  startDate: string;
  /** The second half of a range field. */
  endDate: string;
  /** The footer of a range while the user picks its start. */
  pickStart: string;
  /** The footer of a range while the user picks its end. */
  pickEnd: string;
  /** Shown before a range's start time in the footer. */
  from: string;
  /** Shown before a range's end time in the footer. */
  to: string;
  /** The name that screen readers announce for a range's start time. */
  startTime: string;
  /** The name that screen readers announce for a range's end time. */
  endTime: string;
  /**
   * The footer of a picked range: how many days it holds, counting both
   * ends.
   */
  days: (count: number) => string;
}
