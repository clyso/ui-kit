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
    'A question asked right at the button, before an action that is small but hard to take back: revoke a key, delete a stored file, remove a tag. Wrap the button; `@confirm` does the work. For a bigger loss, `CDialog`.',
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
      title: 'At the button',
      description:
        '`title` names the thing ("Revoke key AKIA4F2KX7Q?"), `description` says what follows, and `confirmText` is the verb. `danger` for an action that loses something: the button turns red and the focus starts on Cancel, so a stray [[enter]] does nothing. [[esc]] or a click elsewhere cancels. `icon` puts an icon before the question, by name as in `CIcon`: amber, red with `danger`; `#icon` takes art of your own.',
      items: [],
      live: { component: PopconfirmKeys, source: popconfirmKeysSource },
    },
    {
      title: 'Waiting for the server',
      description:
        'Return a Promise from `@confirm` and the panel stays open with the button spinning; it closes when the Promise resolves and stays when it rejects, so the user can try again. A `@confirm` that returns `false`, or a Promise of `false`, keeps it open with nothing reported. This one fails the first time.',
      items: [],
      live: { component: PopconfirmAsync, source: popconfirmAsyncSource },
    },
    {
      title: 'Words, markup, placement, off',
      description:
        '`cancelText` names the way out (“Keep it”). The `#description` slot takes markup. `placement` puts the panel on any side; `:show-arrow="false"` drops its arrow. `disabled` asks nothing: the button’s own click does the work, for a question asked only sometimes (turn Ask before deleting off).',
      items: [],
      live: { component: PopconfirmParts, source: popconfirmPartsSource },
    },
    {
      title: 'Popconfirm or modal',
      description:
        'A popconfirm for one small thing: a key, a tag, a file, a session. A `CDialog` when much is lost for good, the consequences need reading, the name must be typed (`confirmName`, as here), there are options, or the action covers many selected rows. Undoable actions ask nothing: do them and offer Undo in a toast.',
      items: [],
      live: { component: PopconfirmOrModal, source: popconfirmOrModalSource },
    },
  ],
};
