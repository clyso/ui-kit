import { CCopyButton } from '../../src';
import CopyButtonPlaces from './live/CopyButtonPlaces.vue';
import copyButtonPlacesSource from './live/CopyButtonPlaces.vue?raw';
import type { ComponentDemo } from '../types';

export const cCopyButtonDemo: ComponentDemo = {
  name: 'CCopyButton',
  summary:
    'Puts a value on the clipboard: a command, a key, an id. Its label never changes: the icon turns to a tick that draws itself and a “Copied” tooltip shows for a moment, and a screen reader hears it. With its words or as an icon alone. Works on a page that is not secure and inside a modal, where the clipboard API alone does not.',
  component: CCopyButton,
  playgroundProps: { value: 'ceph osd set noout' },
  examples: [
    {
      title: 'With words, or the icon alone',
      description:
        'With words, it says nothing on hover: the words are there. `iconOnly` shows its `label` as a tooltip on hover, and “Copied” in its place after a click. Click each.',
      items: [
        { props: { value: 'ceph -s' }, label: 'with words' },
        {
          props: { value: 'ceph -s', iconOnly: true, label: 'Copy command' },
          label: 'icon only',
        },
      ],
    },
    {
      title: 'Looks',
      description:
        '`tertiary`, a soft fill, by default; `secondary` framed, on a plain ground; `ghost`, nothing until the pointer is on it, in a strip or a row.',
      items: [
        { props: { value: 'ceph -s' }, label: 'tertiary' },
        {
          props: { value: 'ceph -s', variant: 'secondary' },
          label: 'secondary',
        },
        { props: { value: 'ceph -s', variant: 'ghost' }, label: 'ghost' },
        {
          props: { value: 'ceph -s', iconOnly: true, label: 'Copy command' },
          label: 'tertiary',
        },
        {
          props: {
            value: 'ceph -s',
            iconOnly: true,
            label: 'Copy command',
            variant: 'secondary',
          },
          label: 'secondary',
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
      title: 'Sizes, and its words',
      description:
        'The sizes of `CButton`: `xs` in a table row, `sm` (the default) beside a value, `md` with the density. `label`, `copiedLabel` and `failedLabel` translate it.',
      items: [
        { props: { value: 'ceph -s', size: 'xs' }, label: 'xs' },
        { props: { value: 'ceph -s', size: 'sm' }, label: 'sm' },
        { props: { value: 'ceph -s', size: 'md' }, label: 'md' },
        {
          props: {
            value: 'ceph -s',
            label: 'Kopieren',
            copiedLabel: 'Kopiert',
          },
          label: 'translated',
        },
      ],
    },
    {
      title: 'Beside a value',
      description:
        '`iconOnly` where the value is right there: `label` is then its accessible name and its tooltip, and “Copied” takes its place in the tooltip after a click. In a field, it goes in `CInput`’s `#actions`.',
      items: [],
      live: { component: CopyButtonPlaces, source: copyButtonPlacesSource },
    },
  ],
};
