import { CCopyAs } from '../../src';
import CopyAsForm from './live/CopyAsForm.vue';
import copyAsFormSource from './live/CopyAsForm.vue?raw';
import { DRAIN_FORMATS } from './patterns-data';
import type { ComponentDemo } from '../types';

export const cCopyAsDemo: ComponentDemo = {
  name: 'CCopyAs',
  summary:
    "“Copy as” is a button that copies the operation a form is about to run, written as a command or code for another tool: chorusctl, curl, kubectl or Terraform. The command is filled in with the form's values, so an operator can paste it into a runbook or a script. Put it next to every button that runs a real operation. Pass the formats as `formats`, each with its ready text in `code`. A click opens a menu of the formats, and picking one copies it: the icon turns into a check mark and a tooltip says “Copied”.",
  component: CCopyAs,
  playgroundProps: { formats: DRAIN_FORMATS },
  playgroundNames: { formats: 'formats' },
  examples: [
    {
      title: 'Next to the main button',
      description:
        "Put it next to the form's main button. In the `#footer` of a `CDrawer`, where the buttons stand one under another, it is as wide as they are. The `copy` event tells which format was copied.",
      items: [],
      live: { component: CopyAsForm, source: copyAsFormSource },
    },
    {
      title: 'Sizes',
      description:
        'Set `size` to match the buttons next to it: `md` (the default) or `sm`.',
      items: [
        { props: { formats: DRAIN_FORMATS }, label: 'md' },
        { props: { formats: DRAIN_FORMATS, size: 'sm' }, label: 'sm' },
      ],
    },
    {
      title: 'Disabled',
      description:
        'Set `disabled` while the form is not valid yet. The button is also disabled when `formats` is empty.',
      items: [
        {
          props: { formats: DRAIN_FORMATS, disabled: true },
          label: 'disabled',
        },
        { props: { formats: [] }, label: 'no formats' },
      ],
    },
  ],
};
