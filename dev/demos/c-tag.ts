import { CTag } from '../../src';
import type { ComponentDemo } from '../types';

export const cTagDemo: ComponentDemo = {
  name: 'CTag',
  summary:
    'A label on a thing: its state, in one or two words. The word and the dot carry the meaning; the colour reinforces it. Never clickable: one that filters or navigates is a button, one you remove is a token in a select.',
  component: CTag,
  children: 'Healthy',
  playgroundProps: { type: 'success', dot: true },
  examples: [
    {
      title: 'States',
      description:
        'A `dot` before the word. `success`, `info`, `warning`, `error`, and `neutral` for a state with no urgency.',
      items: [
        { props: { type: 'success', dot: true }, children: 'Healthy' },
        { props: { type: 'info', dot: true }, children: 'Syncing' },
        { props: { type: 'warning', dot: true }, children: 'Degraded' },
        { props: { type: 'error', dot: true }, children: 'Offline' },
        { props: { type: 'neutral', dot: true }, children: 'Paused' },
      ],
    },
    {
      title: 'With an icon',
      description:
        'An `icon` takes the dot’s place; never both, never at the end.',
      items: [
        { props: { type: 'neutral', icon: 'clock' }, children: 'Scheduled' },
        { props: { type: 'info', icon: 'filter' }, children: 'Filtered' },
        { props: { type: 'success', icon: 'check' }, children: 'Verified' },
        { props: { type: 'error', icon: 'x' }, children: 'Rejected' },
      ],
    },
    {
      title: 'Live, and Clyso’s own',
      description:
        '`live` pulses the dot slowly, for something really connected right now. `brand` marks what is Clyso’s own, such as a built-in profile; it is never a state.',
      items: [
        { props: { type: 'success', live: true }, children: 'Live' },
        { props: { type: 'brand' }, children: 'Clyso' },
      ],
    },
  ],
};
