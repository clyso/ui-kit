import { CAccordion } from '../../src';
import AccordionSettings from './live/AccordionSettings.vue';
import accordionSettingsSource from './live/AccordionSettings.vue?raw';
import type { ComponentDemo } from '../types';

export const cAccordionDemo: ComponentDemo = {
  name: 'CAccordion',
  summary:
    'Sections that open in place: grouped settings, a list of findings, questions and answers. `CAccordion` holds `CAccordionItem`s, as Ant’s `Collapse`, naive-ui’s `NCollapse` and Element’s `el-collapse` hold their panels: `v-model` is the `name`s of the open ones.',
  component: CAccordion,
  playground: false,
  parts: ['CAccordionItem'],
  examples: [
    {
      title: 'Settings in sections',
      description:
        'Sections open on their own; `single` keeps one open at a time. The whole header is the button; hover colours the title and the chevron, with no fill. `extra` sits at the header’s end — a count, a state — or `#extra` for a tag. A `disabled` section shows but does not open. The body opens with the kit’s collapse, the chevron turns with it.',
      items: [],
      live: { component: AccordionSettings, source: accordionSettingsSource },
    },
  ],
};
