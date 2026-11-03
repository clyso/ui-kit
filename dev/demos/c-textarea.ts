import { CTextarea } from '../../src';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 320px';

const CONFIG = `replicate:
  source: "mcb-prod"
  target: "mcb-dr"`;

export const cTextareaDemo: ComponentDemo = {
  name: 'CTextarea',
  summary:
    'Text of several lines. It resizes vertically, or grows with its text up to `maxRows`. The `mono` variant is for pasted YAML and commands. Its label, hint and error come from the `CField` around it, as for an input.',
  component: CTextarea,
  playgroundStyle: 'width: 360px',
  playgroundProps: {
    placeholder: 'Why does this cluster exist?',
    label: 'Description',
  },
  examples: [
    {
      title: 'Prose and pasted config',
      description:
        'Plain text is set in the body font. `mono` sets it in the code font and turns off spellcheck, which would underline every key of a YAML file.',
      items: [
        {
          props: {
            placeholder: 'Why does this cluster exist?',
            label: 'Description',
          },
          label: 'default',
          context: { style: BOX },
        },
        {
          props: { modelValue: CONFIG, mono: true, label: 'Paste config' },
          label: 'mono',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Growing with the text',
      description:
        'With `maxRows` the box starts at `rows` and grows as lines are added, then scrolls. The resize handle goes, since the height is no longer the user’s to set. Type a few lines.',
      items: [
        {
          props: {
            rows: 2,
            maxRows: 6,
            placeholder: 'One line per bucket',
            label: 'Buckets',
          },
          label: 'rows=2, maxRows=6',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'States',
      items: [
        {
          props: { modelValue: 'mcb-prod', invalid: true, label: 'Error' },
          label: 'invalid',
          context: { style: BOX },
        },
        {
          props: { modelValue: CONFIG, mono: true, readonly: true },
          label: 'readonly',
          context: { style: BOX },
        },
        {
          props: { modelValue: 'Created by the operator.', disabled: true },
          label: 'disabled',
          context: { style: BOX },
        },
      ],
    },
  ],
};
