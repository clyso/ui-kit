import { CNotificationCenter } from '../../src';
import NotificationScene from './live/NotificationScene.vue';
import NotificationStates from './live/NotificationStates.vue';
import notificationStatesSource from './live/NotificationStates.vue?raw';
import type { ComponentDemo } from '../types';

export const cNotificationCenterDemo: ComponentDemo = {
  name: 'CNotificationCenter',
  summary:
    'The inbox of system events, the lasting counterpart of a toast: the bell in the header’s end with the unread count, and a panel of the events grouped by day, filtered by All, Unread, Mentions and Alerts. Choosing a row opens what it is about and marks it read; the app keeps the events and sets `read` (`@read`), as with Ant’s and naive’s controlled lists.',
  component: CNotificationCenter,
  scene: NotificationScene,
  playgroundStyle: 'width: 100%',
  playgroundProps: { show: true, note: 'Kept for 30 days' },
  examples: [
    {
      title: 'Loading and empty',
      description:
        '`loading` draws skeleton rows while the first fetch runs. With no events at all the panel says so; the Unread tab with nothing left reads "You’re all caught up". Pick a state, then open the bell.',
      items: [],
      live: { component: NotificationStates, source: notificationStatesSource },
    },
  ],
};
