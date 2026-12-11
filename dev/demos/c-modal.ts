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
    'A question the user answers before going on: a short message and at most two actions. Open it with `v-model:show`; [[esc]], a click outside and the close button close it, and the focus goes back where it was. A form in it asks for one value, such as a new name: a few fields to create something go in a `CDrawer`, beside the list, and a longer form is a page.',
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
        'A title that asks, the consequence in the body, and the actions in `#footer`: the secondary one, then the main one last, named by what it does.',
      items: [],
      live: { component: ModalDecision, source: modalDecisionSource },
    },
    {
      title: 'Something that cannot be undone',
      description:
        '`danger` puts a warning sign before the title and announces the dialog as an alert; keep the red button for deleting. When the user must type the name first, use `CDialog` with `confirmName`: its button stays off until the name matches.',
      items: [],
      live: { component: ModalDelete, source: modalDeleteSource },
    },
    {
      title: 'One value to fill in',
      description:
        'A rename: the form in the body, its buttons in `#footer`, outside the form. Give `CForm` an `id`, and the main `CButton` `type="submit"` and `form` with that id: a click on it and [[enter]] in the field check the form and send `submit`. While it saves, `disabled` on the form, `loading` on the button and `persistent` on the modal.',
      items: [],
      live: { component: ModalForm, source: modalFormSource },
    },
    {
      title: 'While the action runs',
      description:
        '`persistent` while the work runs: [[esc]], a click outside and the close button do nothing, so the result is not lost. `eyebrow` names the thing the dialog is about; `description` adds one line.',
      items: [],
      live: { component: ModalBusy, source: modalBusySource },
    },
    {
      title: 'Wider, a title of its own, no close button',
      description:
        '`width` (px or any CSS length) for a body that needs room, such as two columns of facts. The `#title` slot takes markup: a tag after the words. `:closable="false"` with `persistent` for a step the user cannot skip, as signing in again: only the footer’s button closes it.',
      items: [],
      live: { component: ModalCustom, source: modalCustomSource },
    },
    {
      title: 'Long content',
      description:
        'When the content is taller than the window, the body scrolls; the title and the actions stay in view.',
      items: [],
      live: { component: ModalLong, source: modalLongSource },
    },
  ],
};
