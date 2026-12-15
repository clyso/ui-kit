import { CNotificationCenter } from '../../src';
import { notifications } from './notification-data';
import NotificationScene from './live/NotificationScene.vue';
import NotificationStates from './live/NotificationStates.vue';
import notificationStatesSource from './live/NotificationStates.vue?raw';
import type { ComponentDemo } from '../types';

export const cNotificationCenterDemo: ComponentDemo = {
  name: 'CNotificationCenter',
  summary:
    'A notification center is the inbox of system events: a bell with the number of unread events, which opens a panel with the events listed by day. Use it for events the user may want to come back to, which outlast a `CToast`. Put it in the `#end` slot of `CHeader` and pass the events as `items`. The panel has the tabs All, Unread, Mentions and Alerts. When the user chooses a row, the component emits `select` (go to what the event is about) and `read`; the app then sets `read` on those items.',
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
        'While the first fetch runs, `loading` draws placeholder (skeleton) rows. With no events at all, the panel says so, and the Unread tab with nothing left says "You’re all caught up". Pick a state, then open the bell.',
      items: [],
      live: { component: NotificationStates, source: notificationStatesSource },
    },
  ],
};
