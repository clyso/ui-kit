import { CTag } from '../../src';
import TagInContext from './live/TagInContext.vue';
import tagInContextSource from './live/TagInContext.vue?raw';
import type { ComponentDemo } from '../types';

export const cTagDemo: ComponentDemo = {
  name: 'CTag',
  summary:
    'A tag is a small coloured label that shows the state or the kind of something in one or two words, such as “Healthy” next to a cluster’s name. Use it beside the thing it describes: in a table row, after a title, in a list. A tag is never clickable. For something that filters or navigates, use a `CButton`; for a value the user can remove, use the tokens of a `CSelect`. Put the words in the default slot, choose the meaning with `color`, and add `dot` when the tag shows a state.',
  component: CTag,
  children: 'Healthy',
  playgroundProps: { color: 'success', dot: true },
  examples: [
    {
      title: 'States',
      description:
        'A state tag has a `dot` before the word. Choose the `color` by meaning: `success`, `info`, `warning` and `error`, or `neutral` for a state that needs no attention, such as “Paused”.',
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
        'Leave out `dot` when the tag names a kind of thing rather than a state, such as a role or a region. You can also leave it out where a dot in every row would be too busy. A tag that shows a state should keep its dot.',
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
        'Set `icon` to show an icon before the word. The icon replaces the dot, so a tag never has both. The icon is always at the start, never at the end.',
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
        'With `live`, the dot slowly pulses. Use it for something that is connected right now. `color="primary"` marks something that belongs to Clyso, such as a built-in profile. Never use `primary` for a state.',
      items: [
        { props: { color: 'success', live: true }, children: 'Live' },
        { props: { color: 'primary' }, children: 'Clyso' },
      ],
    },
    {
      title: 'Next to what it describes',
      description:
        'Place a tag after the thing it is about, on the same line: after a cluster’s name, in a table row, or after a page title. A tag never stands alone and never replaces the name.',
      items: [],
      live: { component: TagInContext, source: tagInContextSource },
    },
  ],
};
