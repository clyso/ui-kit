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
    'A dialog asks the user to confirm an action, or tells them something, in a small window over the page. The usual way is to call it from code: `await dialog.confirm({ … })` gives `true` or `false`, and there is nothing to place in the app and no `show` to keep. It has a Cancel button and a confirm button: Enter confirms, [[esc]] cancels, and the focus then goes back to where it was. Only one dialog shows at a time; a second call waits its turn. `CDialog` is the dialog component itself, for a page that keeps it in its template. For a modal with your own content, use `CModal`.',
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
        'Get the API with `const dialog = useDialog()`. `dialog.confirm` takes a title, or an options object: `description`, `confirmText`, `cancelText`, `danger`, `focus`, `width` and `onConfirm`. A `description` can be a render function for markup; it has access to the app’s router, components and plugins. The call resolves to `true` when the user confirms, and to `false` on Cancel, [[esc]], a click outside or the close button. `danger` gives Cancel the focus, so pressing Enter by mistake destroys nothing. When `onConfirm` returns a Promise, the button shows a spinner and the dialog stays open until the Promise resolves. If it rejects, the dialog stays open for another try and the error is reported. If `onConfirm` returns `false`, or a Promise of `false`, the dialog stays open and nothing is reported: the app declined on purpose. `dialog.alert` has one button and resolves when the dialog closes. Calls made while a dialog is open wait in line. A call made from a running `onConfirm` opens in front of its dialog, which waits for the answer. In Ask while busy, refusing the second question makes the first dialog’s `onConfirm` return `false`, and the first dialog stays open.',
      items: [],
      live: { component: DialogCalls, source: dialogCallsSource },
    },
    {
      title: 'In the template',
      description:
        'Use `v-model:show`, `@confirm` and `@cancel` for a dialog that the page keeps in its template. When `@confirm` returns a Promise, the button shows a spinner and the dialog stays open until the Promise resolves, then closes. If the Promise rejects, the dialog stays open for another try. If `@confirm` returns `false`, the dialog stays open with nothing reported, the same as in `CPopconfirm` and `useDialog`. Use `loading` for an action that runs elsewhere.',
      items: [],
      live: { component: DialogInPlace, source: dialogInPlaceSource },
    },
    {
      title: 'Typing the name to confirm',
      description:
        'For an action that cannot be undone, `confirmName` asks the user to type the resource’s name and keeps the danger button disabled until it matches; the field has the focus. The body shows the impact in numbers, the reason the operator gave on the page, and the same action as a CLI command. `dialog.confirm({ danger: true, confirmName })` does the same from code.',
      items: [],
      live: { component: DialogDestructive, source: dialogDestructiveSource },
    },
  ],
};
