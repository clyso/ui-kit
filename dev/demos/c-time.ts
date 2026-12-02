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
    'A moment in time: how long ago ("5 minutes ago", in the reader’s language, moving on by itself), or the date and the clock, or UTC. Pass `value` and pick the `format`. The exact time, in the reader’s zone with its name, shows in a tooltip on hover and keyboard focus.',
  component: CTime,
  playgroundProps: { value: AT },
  examples: [
    {
      title: 'Formats',
      description:
        '`relative` by default. `date`, `time` and `datetime` in the reader’s zone and language; `utc` the same for every reader, the day added when it is not today. Hover or Tab to one for the exact time.',
      items: [
        { props: { value: AT }, label: 'relative' },
        { props: { value: AT, format: 'date' }, label: 'date' },
        { props: { value: AT, format: 'time' }, label: 'time' },
        { props: { value: AT, format: 'datetime' }, label: 'datetime' },
        { props: { value: AT, format: 'utc' }, label: 'utc' },
      ],
    },
    {
      title: 'Ahead',
      description:
        'A moment still to come reads forward: a scrub scheduled, a certificate that expires. It moves on too, towards now.',
      items: [
        { props: { value: SOON }, label: 'in hours' },
        { props: { value: NEXT_WEEK }, label: 'next week' },
        { props: { value: NEXT_WEEK, format: 'date' }, label: 'date' },
      ],
    },
    {
      title: 'Without the tooltip',
      description:
        '`tooltip` off where the exact time is written beside it already, so it is not said twice.',
      items: [{ props: { value: AT, tooltip: false }, label: 'tooltip off' }],
    },
    {
      title: 'Moving on',
      description:
        'A relative time moves on by itself. A long list can pass one `now` to every row instead.',
      items: [],
      live: { component: TimeActivity, source: timeActivitySource },
    },
    {
      title: 'Not a date',
      description:
        'A `value` that is no date is shown as it is, with no tooltip.',
      items: [{ props: { value: 'pending' } }],
    },
  ],
};
