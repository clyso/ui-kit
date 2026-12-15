import { CTime } from '../../src';
import TimeActivity from './live/TimeActivity.vue';
import timeActivitySource from './live/TimeActivity.vue?raw';
import type { ComponentDemo } from '../types';

// One moment for the static examples: the page's open, less a few minutes.
const AT = new Date(Date.now() - 5 * 60_000).toISOString();
// Ahead of the page's open: a scrub scheduled, a certificate expiring.
const SOON = new Date(Date.now() + 3 * 3_600_000).toISOString();
const NEXT_WEEK = new Date(Date.now() + 8 * 86_400_000).toISOString();

export const cTimeDemo: ComponentDemo = {
  name: 'CTime',
  summary:
    'A time component shows a date or a time in a readable form. By default it says how long ago something happened, such as “5 minutes ago”, in the reader’s language, and it updates by itself as time passes. It can also show the date, the clock time, both, or a time in UTC. Use it everywhere you show when something happened or will happen. Pass the moment in `value` and choose `format`. On hover and on keyboard focus, a tooltip shows the exact time in the reader’s time zone, with the zone’s name.',
  component: CTime,
  playgroundProps: { value: AT },
  examples: [
    {
      title: 'Formats',
      description:
        'The default format is `relative`. `date`, `time` and `datetime` use the reader’s time zone and language. `utc` looks the same for every reader; it adds the date when the moment is not today. Hover a time, or move to it with [[tab]], to see the exact time.',
      items: [
        { props: { value: AT }, label: 'relative' },
        { props: { value: AT, format: 'date' }, label: 'date' },
        { props: { value: AT, format: 'time' }, label: 'time' },
        { props: { value: AT, format: 'datetime' }, label: 'datetime' },
        { props: { value: AT, format: 'utc' }, label: 'utc' },
      ],
    },
    {
      title: 'In the future',
      description:
        'A moment that has not come yet is shown as “in 3 hours”, for example a scheduled scrub or a certificate that will expire. It also updates as the moment gets closer.',
      items: [
        { props: { value: SOON }, label: 'in hours' },
        { props: { value: NEXT_WEEK }, label: 'next week' },
        { props: { value: NEXT_WEEK, format: 'date' }, label: 'date' },
      ],
    },
    {
      title: 'Without the tooltip',
      description:
        'Set `tooltip` to `false` when the exact time is already written next to it, so it is not shown twice.',
      items: [{ props: { value: AT, tooltip: false }, label: 'tooltip off' }],
    },
    {
      title: 'Updating by itself',
      description:
        'A relative time updates by itself. In a long list, you can instead pass the same `now` to every row, so all rows count from one clock.',
      items: [],
      live: { component: TimeActivity, source: timeActivitySource },
    },
    {
      title: 'Not a date',
      description:
        'When `value` is not a valid date, it is shown as it is, without a tooltip.',
      items: [{ props: { value: 'pending' } }],
    },
  ],
};
