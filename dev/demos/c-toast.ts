import { CToast } from '../../src';
import ToastCalls from './live/ToastCalls.vue';
import toastCallsSource from './live/ToastCalls.vue?raw';
import type { ComponentDemo } from '../types';

export const cToastDemo: ComponentDemo = {
  name: 'CToast',
  summary:
    'Confirms what the user just did, top right under the header. Shown from code with `useToast()` — from a page or a store, with nothing to place in the app — as Ant’s `notification`, naive-ui’s `useNotification` and Element’s `ElNotification` do. `CToast` is the toast itself, for a page that draws one in place.',
  component: CToast,
  playgroundProps: {
    type: 'success',
    title: 'Bucket deleted',
    description: 'Photos and its 1,204,331 objects are gone.',
    meta: 'just now',
    duration: 0,
  },
  playgroundStyle: 'width: 400px',
  examples: [
    {
      title: 'From code',
      description:
        '`toast.success`, `error`, `warning`, `info` take a title, or the options: `description` (a render function for markup), `meta`, `actions`, `duration`, `closable`, `onClose`. 8 s on screen, the time left drawn along the bottom; pointing at it or focusing it pauses it. An error and a toast with actions stay until closed. `toast.loading` shows a spinner and no timer; the handle it returns turns it into the result with `update`. With `progress` (0–100) a bar runs along its foot — the same `CProgress` as everywhere — and `update` moves it. Newest on top, 12 px apart, five at most; on a phone, full width. Over an open modal or drawer they show and can be pressed too.',
      items: [],
      live: { component: ToastCalls, source: toastCallsSource },
    },
    {
      title: 'The four types',
      description:
        'The alert intents for what happened to an action. At most two actions, right-aligned: the last is the main one (secondary), the other plain.',
      items: [
        {
          props: {
            type: 'success',
            title: 'Cluster added',
            description: 'Frankfurt is now syncing.',
            meta: 'just now',
            duration: 0,
          },
        },
        {
          props: {
            type: 'error',
            title: 'Couldn’t reach the endpoint',
            description: 'rgw.frankfurt.example.io timed out after 30 s.',
            actions: [{ label: 'Dismiss' }, { label: 'Retry' }],
          },
        },
        {
          props: {
            type: 'warning',
            title: 'Quota at 90%',
            description: 'Videos will stop taking writes at 100%.',
            duration: 0,
          },
        },
        {
          props: {
            type: 'info',
            title: 'Saving the lifecycle rule',
            description: 'Photos, Invoices and Backups',
            loading: true,
          },
        },
      ],
    },
    {
      title: 'One line',
      description:
        'A title alone still makes a toast: it keeps a minimum height of 56 px, the line, the icon and the × in its middle. The room in a toast does not follow the density, since it is a message, not a row.',
      items: [
        {
          props: { type: 'success', title: 'Settings saved', duration: 0 },
        },
        {
          props: {
            type: 'info',
            title: 'Copied to the clipboard',
            duration: 0,
          },
        },
      ],
    },
  ],
};
