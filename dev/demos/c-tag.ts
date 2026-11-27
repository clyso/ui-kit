import { CTag } from '../../src';
import TagInContext from './live/TagInContext.vue';
import tagInContextSource from './live/TagInContext.vue?raw';
import type { ComponentDemo } from '../types';

export const cTagDemo: ComponentDemo = {
  name: 'CTag',
  summary:
    'A label on a thing: its state, in one or two words. `color` sets the state, `dot` puts a dot before the word. Never clickable: one that filters or navigates is a `CButton`, one you remove is a token in a `CSelect`.',
  component: CTag,
  children: 'Healthy',
  playgroundProps: { color: 'success', dot: true },
  examples: [
    {
      title: 'States',
      description:
        'A `dot` before the word. `success`, `info`, `warning`, `error`, and `neutral` for a state with no urgency.',
      items: [
        { props: { color: 'success', dot: true }, children: 'Healthy' },
        { props: { color: 'info', dot: true }, children: 'Syncing' },
        { props: { color: 'warning', dot: true }, children: 'Degraded' },
        { props: { color: 'error', dot: true }, children: 'Offline' },
        { props: { color: 'neutral', dot: true }, children: 'Paused' },
      ],
    },
    {
      title: 'Without a dot',
      description:
        'Leave out `dot` for a tag that names a kind rather than a state (a role, a region), or where a dot beside every row would be noise. A state keeps its `dot`.',
      items: [
        { props: { color: 'neutral' }, children: 'Read-only' },
        { props: { color: 'info' }, children: 'Frankfurt' },
        { props: { color: 'success' }, children: 'Owner' },
        { props: { color: 'warning' }, children: 'Trial' },
        { props: { color: 'error' }, children: 'Blocked' },
      ],
    },
    {
      title: 'With an icon',
      description:
        'An `icon` takes the dot’s place; never both, never at the end.',
      items: [
        { props: { color: 'neutral', icon: 'clock' }, children: 'Scheduled' },
        { props: { color: 'info', icon: 'filter' }, children: 'Filtered' },
        { props: { color: 'success', icon: 'check' }, children: 'Verified' },
        { props: { color: 'error', icon: 'x' }, children: 'Rejected' },
      ],
    },
    {
      title: 'Live, and Clyso’s own',
      description:
        '`live` pulses the dot, for something connected right now. `color="primary"` marks what is Clyso’s own, such as a built-in profile; it is never a state.',
      items: [
        { props: { color: 'success', live: true }, children: 'Live' },
        { props: { color: 'primary' }, children: 'Clyso' },
      ],
    },
    {
      title: 'Beside its thing',
      description:
        'A tag sits after what it is about, on the same line: a cluster’s name, a row of a table, a page’s title. Never floating on its own, never in place of the name.',
      items: [],
      live: { component: TagInContext, source: tagInContextSource },
    },
  ],
};
