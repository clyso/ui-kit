import { CAccordion } from '../../src';
import AccordionScene from './live/AccordionScene.vue';
import AccordionSettings from './live/AccordionSettings.vue';
import accordionSettingsSource from './live/AccordionSettings.vue?raw';
import type { ComponentDemo } from '../types';

export const cAccordionDemo: ComponentDemo = {
  name: 'CAccordion',
  summary:
    'Sections that open in place: grouped settings, a list of findings, questions and answers. `CAccordion` holds `CAccordionItem`s, as Ant’s `Collapse`, naive-ui’s `NCollapse` and Element’s `el-collapse` hold their panels: `v-model` is the `name`s of the open ones.',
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
        'Sections open on their own; `single` keeps one open at a time. The whole row is the button and fills on hover, from frame to frame. `extra` sits at the row’s end — a count, a state — or `#extra` for a tag, and the chevron after it turns over as the section opens. A `disabled` section shows but does not open. The body opens with the kit’s collapse, a little below the row.',
      items: [],
      live: { component: AccordionSettings, source: accordionSettingsSource },
    },
  ],
};
