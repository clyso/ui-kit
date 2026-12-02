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
    ariaLabel: 'Description',
  },
  examples: [
    {
      title: 'Prose and pasted config',
      description:
        'Leave it plain for prose. `mono` for pasted YAML and commands: the code font, and no spellcheck.',
      items: [
        {
          props: {
            placeholder: 'Why does this cluster exist?',
            ariaLabel: 'Description',
          },
          label: 'default',
          context: { style: BOX },
        },
        {
          props: { modelValue: CONFIG, mono: true, ariaLabel: 'Paste config' },
          label: 'mono',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'Growing with the text',
      description:
        'With `maxRows` the box starts at `rows` and grows as lines are added, then scrolls; the user cannot resize it. Type a few lines.',
      items: [
        {
          props: {
            rows: 2,
            maxRows: 6,
            placeholder: 'One line per bucket',
            ariaLabel: 'Buckets',
          },
          label: 'rows=2, maxRows=6',
          context: { style: BOX },
        },
      ],
    },
    {
      title: 'States',
      description:
        '`invalid` marks a textarea outside a field; inside one, the field’s `error` does it. `readonly` can be focused, scrolled and copied. `disabled` takes no focus.',
      items: [
        {
          props: { modelValue: 'mcb-prod', invalid: true, ariaLabel: 'Error' },
          label: 'invalid',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: CONFIG,
            mono: true,
            readonly: true,
            ariaLabel: 'Replication config',
          },
          label: 'readonly',
          context: { style: BOX },
        },
        {
          props: {
            modelValue: 'Created by the operator.',
            disabled: true,
            ariaLabel: 'Note',
          },
          label: 'disabled',
          context: { style: BOX },
        },
      ],
    },
  ],
};
