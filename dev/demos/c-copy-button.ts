import { CCopyButton } from '../../src';
import CopyButtonPlaces from './live/CopyButtonPlaces.vue';
import copyButtonPlacesSource from './live/CopyButtonPlaces.vue?raw';
import type { ComponentDemo } from '../types';

export const cCopyButtonDemo: ComponentDemo = {
  name: 'CCopyButton',
  summary:
    'A copy button copies a piece of text to the clipboard with one click. Use it next to a command, a key or an id that the user will want to paste somewhere else. Pass the text to copy as `value`. The button shows a label, or only an icon with `iconOnly`. After a click, a check mark and a “Copied” tooltip appear for a moment, and screen readers announce the result. It also works on pages without HTTPS and inside a modal.',
  component: CCopyButton,
  playgroundProps: { value: 'ceph osd set noout' },
  examples: [
    {
      title: 'With a label or icon only',
      description:
        'A button with a label shows no tooltip on hover, because the label is already visible. With `iconOnly`, the button shows its `label` as a tooltip on hover, and “Copied” after a click. Click each button to try it.',
      items: [
        { props: { value: 'ceph -s' }, label: 'with words' },
        {
          props: { value: 'ceph -s', iconOnly: true, label: 'Copy command' },
          label: 'icon only',
        },
      ],
    },
    {
      title: 'Variants',
      description:
        '`variant` sets the look: `soft` (the default) has a light fill, `outline` has a border, for a plain background, and `ghost` has no fill or border until hovered, for use in a toolbar or a row.',
      items: [
        { props: { value: 'ceph -s' }, label: 'soft' },
        {
          props: { value: 'ceph -s', variant: 'outline' },
          label: 'outline',
        },
        { props: { value: 'ceph -s', variant: 'ghost' }, label: 'ghost' },
        {
          props: { value: 'ceph -s', iconOnly: true, label: 'Copy command' },
          label: 'soft',
        },
        {
          props: {
            value: 'ceph -s',
            iconOnly: true,
            label: 'Copy command',
            variant: 'outline',
          },
          label: 'outline',
        },
        {
          props: {
            value: 'ceph -s',
            iconOnly: true,
            label: 'Copy command',
            variant: 'ghost',
          },
          label: 'ghost',
        },
      ],
    },
    {
      title: 'Sizes',
      description:
        'The button takes the sizes of `CButton`: `xs` in a table row, `sm` (the default) next to a value, and `md`, which follows the density.',
      items: [
        { props: { value: 'ceph -s', size: 'xs' }, label: 'xs' },
        { props: { value: 'ceph -s', size: 'sm' }, label: 'sm' },
        { props: { value: 'ceph -s', size: 'md' }, label: 'md' },
      ],
    },
    {
      title: 'Next to a value',
      description:
        "Use `iconOnly` when the value is shown right next to the button. `label` then becomes the button's accessible name and its tooltip, and after a click the tooltip says “Copied”. Inside a text field, put the button in the `#actions` slot of `CInput`.",
      items: [],
      live: { component: CopyButtonPlaces, source: copyButtonPlacesSource },
    },
  ],
};
