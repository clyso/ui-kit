import { CNotificationCenter } from '../../src';
import { notifications } from './notification-data';
import NotificationScene from './live/NotificationScene.vue';
import NotificationStates from './live/NotificationStates.vue';
import notificationStatesSource from './live/NotificationStates.vue?raw';
import type { ComponentDemo } from '../types';

export const cNotificationCenterDemo: ComponentDemo = {
  name: 'CNotificationCenter',
  summary:
    'The inbox of system events that outlast a `CToast`: a bell for the header’s `#end` with the unread count, and a panel of the events by day, filtered by All, Unread, Mentions and Alerts. Pass the events as `items`. Choosing a row fires `@select` (go to what it is about) and `@read`; the app sets `read` on those items.',
  component: CNotificationCenter,
  scene: NotificationScene,
  playgroundStyle: 'width: 100%',
  playgroundProps: {
    items: notifications(),
    show: false,
    note: 'Kept for 30 days',
  },
  playgroundModels: ['show'],
  playgroundNames: { items: 'items' },
  playgroundEvents: { read: 'markRead', select: 'open' },
  playgroundScript: `import { ref } from 'vue';
import { CNotificationCenter, type NotificationItem } from '@clyso/ui-kit';

// The app keeps the events, from its store or an API.
const items = ref<NotificationItem[]>([]);
const show = ref(false);

function markRead(keys: (string | number)[]): void {
  items.value = items.value.map((item) =>
    keys.includes(item.key) ? { ...item, read: true } : item,
  );
}

// Go to what the event is about.
function open(item: NotificationItem): void {}`,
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
