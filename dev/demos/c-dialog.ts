import { CDialog } from '../../src';
import DialogCalls from './live/DialogCalls.vue';
import dialogCallsSource from './live/DialogCalls.vue?raw';
import DialogDestructive from './live/DialogDestructive.vue';
import dialogDestructiveSource from './live/DialogDestructive.vue?raw';
import DialogInPlace from './live/DialogInPlace.vue';
import dialogInPlaceSource from './live/DialogInPlace.vue?raw';
import DialogScene from './live/DialogScene.vue';
import type { ComponentDemo } from '../types';

export const cDialogDemo: ComponentDemo = {
  name: 'CDialog',
  summary:
    'A question asked from code: `await dialog.confirm({ … })` is `true` or `false`, with nothing to place in the app and no `show` to keep. It has Cancel and the confirm button: Enter confirms, [[esc]] cancels, the focus goes back where it was. One at a time; a second call waits its turn. `CDialog` is the dialog itself, for a page that keeps it in place.',
  component: CDialog,
  playgroundProps: {
    title: 'Pause replication?',
    description: 'Backup falls behind while paused.',
    confirmText: 'Pause replication',
    show: false,
  },
  scene: DialogScene,
  playgroundModels: ['show'],
  playgroundEvents: { confirm: 'pause' },
  examples: [
    {
      title: 'From code',
      description:
        '`const dialog = useDialog()`. `dialog.confirm` takes a title, or the options: `description` (a render function for markup, with the app’s router, components and plugins), `confirmText`, `cancelText`, `danger`, `focus`, `width`, `onConfirm`. It resolves `true` on confirm, `false` on Cancel, [[esc]], a click outside or the close button. `danger` gives Cancel the focus, so a stray Enter destroys nothing. With `onConfirm` returning a Promise, the button spins and the dialog stays until it resolves; when it rejects, the dialog stays for another try and the error is reported. An `onConfirm` that returns `false`, or a Promise of `false`, keeps it open with nothing reported: the app declined on purpose. `dialog.alert` has one button and resolves when closed. Calls made while one is open wait in line; one made from a running `onConfirm` opens in front of its dialog, which waits for the answer. In Ask while busy, refusing the second question makes the first one’s `onConfirm` return `false`, and the first dialog stays.',
      items: [],
      live: { component: DialogCalls, source: dialogCallsSource },
    },
    {
      title: 'In place',
      description:
        '`v-model:show`, `@confirm` and `@cancel`, for a dialog the page keeps. A promise from `@confirm` spins the button and holds the dialog until it resolves, then closes it; a rejected one keeps it open for another try, and a `false` from `@confirm` keeps it open with nothing reported, as `CPopconfirm` and `useDialog` do. `loading` is for an action that runs elsewhere.',
      items: [],
      live: { component: DialogInPlace, source: dialogInPlaceSource },
    },
    {
      title: 'Typing the name to confirm',
      description:
        'For an action that cannot be undone: `confirmName` asks for the resource’s name and keeps the danger button disabled until it matches; the field holds the focus. The body shows the impact in numbers, the reason the operator gave on the page, and the same action as a CLI command. `dialog.confirm({ danger: true, confirmName })` does the same from code.',
      items: [],
      live: { component: DialogDestructive, source: dialogDestructiveSource },
    },
  ],
};
