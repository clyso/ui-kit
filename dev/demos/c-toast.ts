import { CToast } from '../../src';
import ToastCalls from './live/ToastCalls.vue';
import toastCallsSource from './live/ToastCalls.vue?raw';
import ToastPlacement from './live/ToastPlacement.vue';
import toastPlacementSource from './live/ToastPlacement.vue?raw';
import type { ComponentDemo } from '../types';

export const cToastDemo: ComponentDemo = {
  name: 'CToast',
  summary:
    'Confirms what the user just did, top right under the header or where the app puts the stack. Show it from code with `useToast()` — from a page or a store, with nothing to place in the app: `toast.success(…)`, `error`, `warning`, `info`, `primary`, `loading`. `CToast` is the toast itself, for a page that draws one in place.',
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
        '`toast.success`, `error`, `warning`, `info`, `primary` take a title, or the options: `description` (a render function for markup, with the app’s router, components and plugins), `meta`, `actions`, `duration`, `icon`, `closable`, `onClose`. A `key` makes the same message one toast: calling it again replaces it, shown afresh. A toast stays 8 s (`duration`; `0` keeps it); pointing at it or focusing it pauses the time. An error and a toast with actions stay until closed. `toast.loading` shows a spinner and no timer; the handle it returns turns it into the result with `update`. With `percentage` (0–100) a bar runs along its foot — the same `CProgress` as everywhere — and `update` moves it. At most five show at once, three on a phone (`configureToasts({ max, maxOnPhone })` changes it), newest on top: in the default place it slides in from the right, from the top on a phone, and the others move down. They work over an open modal, drawer or command palette too, and keep clear of it: beside it where the window has room, else below it, else under its head. An error or a warning is read out at once, the rest in turn.',
      items: [],
      live: { component: ToastCalls, source: toastCallsSource },
    },
    {
      title: 'Where they appear',
      description:
        '`configureToasts({ placement })`, once in `main.ts`, puts the stack in another corner or in the middle of the top or bottom edge: `top-right` (the default), `top`, `top-left`, `bottom-right`, `bottom`, `bottom-left`. A toast slides in from the nearest edge of the window — the right or left one for a corner, the top or bottom one for the middle — and the newest is the one nearest the edge: at the bottom it comes in at the foot of the stack and the others move up. On a phone the stack spans the width, at the top under the header or at the bottom above the `CBottomBar`. Over an open modal, drawer or command palette it keeps clear in every place: beside the panel where the window has room, else past it, else clear of its head (at the top) or its footer (at the bottom). Tab reaches the newest first wherever the stack stands.',
      items: [],
      live: { component: ToastPlacement, source: toastPlacementSource },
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
