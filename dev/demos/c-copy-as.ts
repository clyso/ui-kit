import { CCopyAs } from '../../src';
import CopyAsForm from './live/CopyAsForm.vue';
import copyAsFormSource from './live/CopyAsForm.vue?raw';
import { DRAIN_FORMATS } from './patterns-data';
import type { ComponentDemo } from '../types';

export const cCopyAsDemo: ComponentDemo = {
  name: 'CCopyAs',
  summary:
    'Beside every button that does a real operation: the same operation as chorusctl, curl, kubectl or Terraform, filled in with the form’s values, so an operator can paste it into a runbook. Pass `formats`, each with its text; the button opens them, and picking one copies it; the icon turns to a tick and a tooltip says “Copied”.',
  component: CCopyAs,
  playgroundProps: { formats: DRAIN_FORMATS },
  playgroundNames: { formats: 'formats' },
  examples: [
    {
      title: 'Beside the action',
      description:
        'Next to the form’s main button; in a `CDrawer`’s `#footer`, where the actions stand one under the other, it is as wide as they are. `copy` reports what was copied.',
      items: [],
      live: { component: CopyAsForm, source: copyAsFormSource },
    },
    {
      title: 'Sizes',
      description:
        '`size` matches the buttons beside it: `md` (the default) or `sm`.',
      items: [
        { props: { formats: DRAIN_FORMATS }, label: 'md' },
        { props: { formats: DRAIN_FORMATS, size: 'sm' }, label: 'sm' },
      ],
    },
    {
      title: 'Disabled',
      description:
        '`disabled` while the form is not valid yet; with no `formats` it is disabled too.',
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
