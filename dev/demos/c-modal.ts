import { CModal } from '../../src';
import ModalScene from './live/ModalScene.vue';
import ModalCustom from './live/ModalCustom.vue';
import modalCustomSource from './live/ModalCustom.vue?raw';
import ModalBusy from './live/ModalBusy.vue';
import modalBusySource from './live/ModalBusy.vue?raw';
import ModalDecision from './live/ModalDecision.vue';
import modalDecisionSource from './live/ModalDecision.vue?raw';
import ModalDelete from './live/ModalDelete.vue';
import ModalForm from './live/ModalForm.vue';
import modalFormSource from './live/ModalForm.vue?raw';
import modalDeleteSource from './live/ModalDelete.vue?raw';
import ModalLong from './live/ModalLong.vue';
import modalLongSource from './live/ModalLong.vue?raw';
import type { ComponentDemo } from '../types';

export const cModalDemo: ComponentDemo = {
  name: 'CModal',
  summary:
    'A modal is a window that opens over the page and asks the user to answer before going on: a short message and at most two actions. Open and close it with `v-model:show`. [[esc]], a click outside and the close button close it, and the focus then goes back to where it was. Put the message in the body and the buttons in the `#footer` slot. A form in a modal asks for one value, such as a new name. For a few fields that create something, use a `CDrawer` next to the list; a longer form belongs on its own page. To ask a yes-or-no question from code, use `useDialog()`.',
  component: CModal,
  children: 'New files keep arriving but are not copied until you resume.',
  scene: ModalScene,
  playgroundProps: { title: 'Pause replication?', show: false },
  playgroundModels: ['show'],
  slotCode: `New files keep arriving but are not copied until you resume.
<template #footer>
  <CButton variant="outline" @click="show = false">Cancel</CButton>
  <CButton variant="solid" @click="pause">Pause replication</CButton>
</template>`,
  examples: [
    {
      title: 'A decision',
      description:
        'Write the title as a question, the consequence in the body, and put the actions in `#footer`: the secondary action first, then the main action last, named after what it does.',
      items: [],
      live: { component: ModalDecision, source: modalDecisionSource },
    },
    {
      title: 'An action that cannot be undone',
      description:
        '`danger` puts a warning sign before the title, and screen readers announce the modal as an alert. Use the red button only for deleting. When the user must type the name first, use `CDialog` with `confirmName`: its button stays disabled until the name matches.',
      items: [],
      live: { component: ModalDelete, source: modalDeleteSource },
    },
    {
      title: 'One value to fill in',
      description:
        'A rename: the form is in the body and its buttons are in `#footer`, outside the form. Give `CForm` an `id`, and give the main `CButton` `type="submit"` and `form` set to that id. Then a click on the button, or [[enter]] in the field, validates the form and emits `submit`. While it saves, set `disabled` on the form, `loading` on the button and `persistent` on the modal.',
      items: [],
      live: { component: ModalForm, source: modalFormSource },
    },
    {
      title: 'While the action runs',
      description:
        'Set `persistent` while the work runs: [[esc]], a click outside and the close button then do nothing, so the result is not lost. `eyebrow` names the thing the modal is about, and `description` adds one line under the title.',
      items: [],
      live: { component: ModalBusy, source: modalBusySource },
    },
    {
      title: 'Width, a custom title and no close button',
      description:
        'Set `width` (in px or any CSS length) for a body that needs room, such as two columns of facts. The `#title` slot takes markup, such as a tag after the words. Use `:closable="false"` with `persistent` for a step the user cannot skip, such as signing in again: only the button in the footer closes it.',
      items: [],
      live: { component: ModalCustom, source: modalCustomSource },
    },
    {
      title: 'Long content',
      description:
        'When the content is taller than the window, the body scrolls, while the title and the actions stay in view.',
      items: [],
      live: { component: ModalLong, source: modalLongSource },
    },
  ],
};
