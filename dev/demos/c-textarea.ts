import { CTextarea } from '../../src';
import type { ComponentDemo } from '../types';

const BOX = 'display: block; width: 320px';

const CONFIG = `replicate:
  source: "mcb-prod"
  target: "mcb-dr"`;

export const cTextareaDemo: ComponentDemo = {
  name: 'CTextarea',
  summary:
    'A textarea is a box where the user types text of several lines, such as a description, a comment or pasted configuration. For a single line, use `CInput`. Bind the text with `v-model`. The user can drag the box taller, or, with `maxRows`, the box grows with its text up to that many lines. `mono` switches to the code font for pasted YAML and commands. As with an input, wrap it in a `CField` to give it a label, a hint and an error.',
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
        'Leave the textarea plain for ordinary text. For pasted YAML and commands, set `mono`: it uses the code font and turns off the spell check.',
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
        'With `maxRows`, the box starts at `rows` lines and grows as lines are added; past `maxRows`, it scrolls. The user cannot resize it by hand. Type a few lines to see it grow.',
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
        '`invalid` marks the text as wrong for a textarea outside a `CField`; inside a field, the field’s `error` does this. A `readonly` textarea can be focused, scrolled and copied, but not edited. A `disabled` one cannot take focus.',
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
