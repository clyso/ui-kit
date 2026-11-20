import { CPopconfirm, POPOVER_PLACEMENTS } from '../../src';
import PopconfirmScene from './live/PopconfirmScene.vue';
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
    'A question asked right at the button, before an action that is small but hard to take back: revoke a key, delete a stored file, remove a tag. Wrap the button; `@confirm` does the work. Ant’s `Popconfirm`, naive’s `NPopconfirm`, Element’s `el-popconfirm`.',
  component: CPopconfirm,
  scene: PopconfirmScene,
  slotCode:
    '<CButton variant="danger-outline" icon="trash">Delete bucket</CButton>',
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
        'The question names the thing ("Revoke key AKIA4F2KX7Q?"), one line under it says what follows, and the confirm button is the verb. `danger` makes the button (and the icon, with `showIcon`) red and puts the focus on Cancel, so a stray [[enter]] does nothing; an action that loses nothing keeps the default, with the focus on the verb. Escape or a click elsewhere cancels. `showIcon` puts an icon before the question: `icon` picks it from the set like `CIcon`, `iconColor` takes any CSS colour (the restart here: `info` in `var(--info)`).',
      items: [],
      live: { component: PopconfirmKeys, source: popconfirmKeysSource },
    },
    {
      title: 'Waiting for the server',
      description:
        'A `@confirm` handler that returns a Promise keeps the panel open with the button spinning; it closes once the Promise resolves, and stays when it rejects, so the operator can try again. This one fails the first time.',
      items: [],
      live: { component: PopconfirmAsync, source: popconfirmAsyncSource },
    },
    {
      title: 'Popconfirm or modal',
      description:
        'A popconfirm for one thing, small, asked in one line where it was clicked: a key, a tag, a file, a session. A dialog when much is lost for good, the consequences need reading, the name must be typed (`CDialog` with `confirmName`, as here), there are options (also delete the data), or the action covers many selected rows. Undoable actions ask nothing: do them and offer Undo in a toast.',
      items: [],
      live: { component: PopconfirmOrModal, source: popconfirmOrModalSource },
    },
  ],
};
