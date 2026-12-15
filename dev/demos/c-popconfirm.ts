import { CPopconfirm, POPOVER_PLACEMENTS } from '../../src';
import PopconfirmScene from './live/PopconfirmScene.vue';
import PopconfirmParts from './live/PopconfirmParts.vue';
import popconfirmPartsSource from './live/PopconfirmParts.vue?raw';
import PopconfirmAsync from './live/PopconfirmAsync.vue';
import popconfirmAsyncSource from './live/PopconfirmAsync.vue?raw';
import PopconfirmKeys from './live/PopconfirmKeys.vue';
import popconfirmKeysSource from './live/PopconfirmKeys.vue?raw';
import PopconfirmOrModal from './live/PopconfirmOrModal.vue';
import popconfirmOrModalSource from './live/PopconfirmOrModal.vue?raw';
import type { ComponentDemo } from '../types';

export const cPopconfirmDemo: ComponentDemo = {
  name: 'CPopconfirm',
  summary:
    'A popconfirm is a small panel that opens next to a button and asks the user to confirm before an action that is small but hard to undo: revoking a key, deleting a stored file, removing a tag. Wrap the button in `CPopconfirm`, write the question in `title`, and do the work in `@confirm`; it runs only when the user confirms. For a bigger loss, use a `CDialog`.',
  component: CPopconfirm,
  scene: PopconfirmScene,
  slotCode:
    '<CButton variant="outline" color="error" icon="trash">Delete bucket</CButton>',
  playgroundProps: {
    title: 'Delete bucket photos-frankfurt?',
    description: 'Its 1,204,331 objects go with it.',
    confirmText: 'Delete',
    danger: true,
  },
  propOptions: { placement: POPOVER_PLACEMENTS },
  examples: [
    {
      title: 'A question at the button',
      description:
        '`title` names the thing ("Revoke key AKIA4F2KX7Q?"), `description` says what happens next, and `confirmText` is the verb on the button. Set `danger` for an action that loses something: the button turns red and the focus starts on Cancel, so pressing [[enter]] by mistake does nothing. [[esc]] or a click elsewhere cancels. `icon` puts an icon before the question, by name as in `CIcon`; it is amber, or red with `danger`. The `#icon` slot takes your own picture.',
      items: [],
      live: { component: PopconfirmKeys, source: popconfirmKeysSource },
    },
    {
      title: 'Waiting for the server',
      description:
        'Return a Promise from `@confirm`, and the panel stays open with a spinner on the button. It closes when the Promise resolves and stays open when it rejects, so the user can try again. If `@confirm` returns `false`, or a Promise of `false`, the panel stays open and no error is reported. This example fails the first time.',
      items: [],
      live: { component: PopconfirmAsync, source: popconfirmAsyncSource },
    },
    {
      title: 'Button text, markup, placement and turning it off',
      description:
        '`cancelText` names the way out (“Keep it”). The `#description` slot takes markup. `placement` puts the panel on any side, and `:show-arrow="false"` removes its arrow. With `disabled`, no question is asked and the button’s own click does the work; use it for a question that is asked only sometimes (here, turn off Ask before deleting).',
      items: [],
      live: { component: PopconfirmParts, source: popconfirmPartsSource },
    },
    {
      title: 'Popconfirm or dialog',
      description:
        'Use a popconfirm for one small thing: a key, a tag, a file, a session. Use a `CDialog` when much is lost for good, when the consequences need reading, when the user must type the name (`confirmName`, as here), when there are options, or when the action covers many selected rows. Actions that can be undone need no question: do them and offer Undo in a toast.',
      items: [],
      live: { component: PopconfirmOrModal, source: popconfirmOrModalSource },
    },
  ],
};
