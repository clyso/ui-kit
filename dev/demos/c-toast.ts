import { CToast } from '../../src';
import ToastCalls from './live/ToastCalls.vue';
import toastCallsSource from './live/ToastCalls.vue?raw';
import ToastPlacement from './live/ToastPlacement.vue';
import toastPlacementSource from './live/ToastPlacement.vue?raw';
import type { ComponentDemo } from '../types';

export const cToastDemo: ComponentDemo = {
  name: 'CToast',
  summary:
    'A toast is a short message that pops up in a corner of the window to confirm what the user has just done ("Bucket deleted") and then disappears by itself. Use it for feedback on an action; for a message about the state of the page that must stay, use a `CAlert`. You show a toast from code with `useToast()`, from a page or from a store, and there is nothing to place in the app: call `toast.success(…)`, `error`, `warning`, `info`, `primary` or `loading`. `CToast` is the toast box itself, for a page that draws one in place.',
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
        'Call `toast.success`, `error`, `warning`, `info` or `primary` with a title, or with an options object: `description`, `meta`, `actions`, `duration`, `icon`, `closable` and `onClose`. A `description` can be a render function for markup; it has access to the app’s router, components and plugins. Toasts with the same `key` are one toast: calling it again replaces the old one and shows it afresh. A toast stays for 8 seconds (`duration`; `0` keeps it until it is closed), and the time pauses while the pointer is over it or it has focus. An error and a toast with actions stay until the user closes them. `toast.loading` shows a spinner and no timer; call `update` on the handle it returns to turn it into the result. With `percentage` (0–100), a progress bar (the same `CProgress` as everywhere) runs along the bottom of the toast, and `update` moves it. At most five toasts show at once, three on a phone; change this with `configureToasts({ max, maxOnPhone })`. The newest is on top: in the default place it slides in from the right (from the top on a phone), and the others move down. Toasts also work over an open modal, drawer or command palette and do not cover it: they stand beside it if the window has room, otherwise below it, otherwise under its header. Screen readers announce an error or a warning at once and the other types in turn.',
      items: [],
      live: { component: ToastCalls, source: toastCallsSource },
    },
    {
      title: 'Where they appear',
      description:
        'Call `configureToasts({ placement })` once in `main.ts` to move the stack to another corner or to the middle of the top or bottom edge: `top-right` (the default), `top`, `top-left`, `bottom-right`, `bottom` or `bottom-left`. A toast slides in from the nearest edge of the window: from the right or left edge in a corner, from the top or bottom edge in the middle. The newest toast is always the one nearest the edge, so at the bottom it appears at the foot of the stack and the others move up. On a phone the stack takes the full width, at the top under the header or at the bottom above the `CBottomBar`. Over an open modal, drawer or command palette the stack does not cover the panel in any placement: it stands beside the panel if the window has room, otherwise past it, otherwise clear of its header (at the top) or its footer (at the bottom). [[tab]] reaches the newest toast first, wherever the stack is.',
      items: [],
      live: { component: ToastPlacement, source: toastPlacementSource },
    },
    {
      title: 'Types',
      description:
        'Use `success`, `error`, `warning` and `info` to say what happened to an action. Use `primary`, with a bell icon, for news in the product’s colour that is none of these. `icon` sets a different icon, and `false` removes it. A toast can have at most two actions, aligned to the right: the last one is the main action (a secondary button), the other one is plain.',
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
            description:
              'At 100%, the bucket Videos will stop accepting new data.',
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
      description: 'For a short confirmation, a `title` alone is enough.',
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
