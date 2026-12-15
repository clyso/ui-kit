import { CAccordion } from '../../src';
import AccordionScene from './live/AccordionScene.vue';
import AccordionSettings from './live/AccordionSettings.vue';
import accordionSettingsSource from './live/AccordionSettings.vue?raw';
import type { ComponentDemo } from '../types';

export const cAccordionDemo: ComponentDemo = {
  name: 'CAccordion',
  summary:
    "An accordion is a stack of sections that the user opens and closes in place. Each section has a heading row, and a click on the row shows or hides the content under it. Use it for grouped settings, a list of findings, or questions with answers, when showing everything at once would make the page too long. Put `CAccordionItem`s inside a `CAccordion` and give each item a unique `name`. The accordion's `v-model` is the array of names of the open sections.",
  component: CAccordion,
  scene: AccordionScene,
  slotCode:
    '<CAccordionItem name="replication" title="Replication" extra="Frankfurt → Stockholm">…</CAccordionItem>\n<CAccordionItem name="lifecycle" title="Lifecycle">…</CAccordionItem>\n<CAccordionItem name="encryption" title="Encryption" disabled>…</CAccordionItem>',
  playgroundProps: { modelValue: ['replication'] },
  parts: ['CAccordionItem'],
  examples: [
    {
      title: 'Settings in sections',
      description:
        'By default, each section opens and closes independently. With `single`, only one section is open at a time: opening one closes the others. A click anywhere on the heading row toggles the section. The `extra` prop shows short text at the end of the row, such as a count or a state; for markup, such as a tag, use the `#extra` slot. A `disabled` section is visible but cannot be opened.',
      items: [],
      live: { component: AccordionSettings, source: accordionSettingsSource },
    },
  ],
};
