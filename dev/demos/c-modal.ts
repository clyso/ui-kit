import { CModal } from '../../src';
import ModalBusy from './live/ModalBusy.vue';
import modalBusySource from './live/ModalBusy.vue?raw';
import ModalDecision from './live/ModalDecision.vue';
import modalDecisionSource from './live/ModalDecision.vue?raw';
import ModalDelete from './live/ModalDelete.vue';
import modalDeleteSource from './live/ModalDelete.vue?raw';
import ModalLong from './live/ModalLong.vue';
import modalLongSource from './live/ModalLong.vue?raw';
import type { ComponentDemo } from '../types';

export const cModalDemo: ComponentDemo = {
  name: 'CModal',
  summary:
    'A question the user answers before going on: a short message and at most two actions. The page stays in view under a blurred scrim; focus stays in the dialog and goes back where it was when it closes. [[esc]], a click outside and the close button close it. Anything to fill in beyond a word is a page, not a modal.',
  component: CModal,
  children: 'New files keep arriving but are not copied until you resume.',
  playgroundProps: { title: 'Pause replication?', show: false },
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
        '`danger` puts a warning sign before the title and announces the dialog as an alert. Red is for deleting only. When the user must type the name first, `CDialog` with `confirmName` asks for it and keeps the red button off until it matches.',
      items: [],
      live: { component: ModalDelete, source: modalDeleteSource },
    },
    {
      title: 'While the action runs',
      description:
        '`persistent` while the work runs: [[esc]], a click outside and the close button do nothing, so the result is not lost. `eyebrow` names the thing the dialog is about; `description` adds one line.',
      items: [],
      live: { component: ModalBusy, source: modalBusySource },
    },
    {
      title: 'Long content',
      description:
        'A dialog taller than the window keeps 32 px from its top and bottom; the body scrolls, the title and the actions stay.',
      items: [],
      live: { component: ModalLong, source: modalLongSource },
    },
  ],
};
