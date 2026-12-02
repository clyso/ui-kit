import { CToast } from '../../src';
import ToastCalls from './live/ToastCalls.vue';
import toastCallsSource from './live/ToastCalls.vue?raw';
import type { ComponentDemo } from '../types';

export const cToastDemo: ComponentDemo = {
  name: 'CToast',
  summary:
    'Confirms what the user just did, top right under the header. Show it from code with `useToast()` — from a page or a store, with nothing to place in the app: `toast.success(…)`, `error`, `warning`, `info`, `primary`, `loading`. `CToast` is the toast itself, for a page that draws one in place.',
  component: CToast,
  playgroundProps: {
    color: 'success',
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
        '`toast.success`, `error`, `warning`, `info`, `primary` take a title, or the options: `description` (a render function for markup), `meta`, `actions`, `duration`, `icon`, `closable`, `onClose`. A `key` makes the same message one toast: calling it again replaces it, shown afresh. A toast stays 8 s (`duration`; `0` keeps it); pointing at it or focusing it pauses the time. An error and a toast with actions stay until closed. `toast.loading` shows a spinner and no timer; the handle it returns turns it into the result with `update`. With `percentage` (0–100) a bar runs along its foot — the same `CProgress` as everywhere — and `update` moves it. At most five show at once, three on a phone (`configureToasts({ max, maxOnPhone })` changes it), newest on top; they work over an open modal or drawer too. An error or a warning is read out at once, the rest in turn.',
      items: [],
      live: { component: ToastCalls, source: toastCallsSource },
    },
    {
      title: 'The types',
      description:
        '`success`, `error`, `warning` and `info` for what happened to an action; `primary` for news in the product’s colour that is none of them, with a bell. `icon` puts another icon, `false` none. At most two actions, right-aligned: the last is the main one (secondary), the other plain.',
      items: [
        {
          props: {
            color: 'success',
            title: 'Cluster added',
            description: 'Frankfurt is now syncing.',
            meta: 'just now',
            duration: 0,
          },
        },
        {
          props: {
            color: 'error',
            title: 'Couldn’t reach the endpoint',
            description: 'rgw.frankfurt.example.io timed out after 30 s.',
            actions: [{ label: 'Ignore' }, { label: 'Retry' }],
          },
        },
        {
          props: {
            color: 'warning',
            title: 'Quota at 90%',
            description: 'Videos will stop taking writes at 100%.',
            duration: 0,
          },
        },
        {
          props: {
            color: 'info',
            title: 'Saving the lifecycle rule',
            description: 'Photos, Invoices and Backups',
            loading: true,
          },
        },
        {
          props: {
            color: 'primary',
            title: 'Version 2.4 is out',
            description: 'Replication now resumes where it stopped.',
            duration: 0,
          },
        },
        {
          props: {
            color: 'primary',
            title: 'Maintenance window starts at 22:00',
            icon: false,
            duration: 0,
          },
        },
      ],
    },
    {
      title: 'One line',
      description: 'A `title` alone is enough for a short confirmation.',
      items: [
        {
          props: { color: 'success', title: 'Settings saved', duration: 0 },
        },
        {
          props: {
            color: 'info',
            title: 'Copied to the clipboard',
            duration: 0,
          },
        },
      ],
    },
  ],
};
