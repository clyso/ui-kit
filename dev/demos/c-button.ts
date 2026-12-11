import { CButton, ICON_NAMES } from '../../src';
import ButtonLink from './live/ButtonLink.vue';
import buttonLinkSource from './live/ButtonLink.vue?raw';
import ButtonStates from './live/ButtonStates.vue';
import buttonStatesSource from './live/ButtonStates.vue?raw';
import type { ComponentDemo } from '../types';

export const cButtonDemo: ComponentDemo = {
  name: 'CButton',
  summary:
    'An action the user takes. Label it with a sentence-case verb, never a noun phrase. One `solid` per visible region; most buttons are `outline`, the default. An `icon` goes before the label, or there is none.',
  component: CButton,
  children: 'Add cluster',
  // A width to fill, so `block` shows; a button without it keeps its own.
  playgroundStyle: 'width: 320px; max-width: 100%',
  propOptions: { icon: ICON_NAMES },
  examples: [
    {
      title: 'Variants and colours',
      description:
        '`variant` is how it looks, `color` what it means. `solid` is the main action of a region. `outline` is the default. `soft` is quieter than `outline`, still a button (Copy beside a value). `ghost` for dense rows and toolbars. `link` is a quiet grey action beside other content (Show details, View all); with `color="primary"` it is a link in a sentence, in the link colour. `color="error"` is destructive: `solid` the final "delete it forever" step, never more than one in view; `outline` the quieter one.',
      items: [
        { props: { variant: 'solid' }, children: 'Add cluster' },
        { props: { variant: 'outline' }, children: 'Cancel' },
        { props: { variant: 'soft' }, children: 'Copy' },
        { props: { variant: 'ghost' }, children: 'Details' },
        { props: { variant: 'link' }, children: 'Show all' },
        { props: { variant: 'link', color: 'primary' }, children: 'runbook' },
        { props: { variant: 'solid', color: 'error' }, children: 'Delete' },
        { props: { variant: 'outline', color: 'error' }, children: 'Remove' },
      ],
    },
    {
      title: 'A link in a sentence',
      description:
        '`variant="link" color="primary"` sits in a line of text and takes its size. With `href` or `to` it is an `<a>`, without them a `<button>`.',
      items: [],
      live: { component: ButtonLink, source: buttonLinkSource },
    },
    {
      title: 'In a status colour',
      description:
        '`soft` and `ghost` also take `info`, `success`, `warning` and `error`: the status’s ink on its tint, for what to do about something in that state. In a `CAlert`’s `#actions` they take the alert’s colour by themselves; set `color` only to make one differ (`neutral` keeps it grey). On `soft` and `ghost`, `error` is a failure’s colour, not a destructive action: a Retry, not a Delete. `solid`, `outline` and `link` keep their own colours.',
      items: [
        {
          props: { variant: 'soft', color: 'info' },
          children: 'View progress',
          label: 'soft · info',
        },
        {
          props: { variant: 'ghost', color: 'info' },
          children: 'Pause',
          label: 'ghost · info',
        },
        {
          props: { variant: 'soft', color: 'success' },
          children: 'View report',
          label: 'soft · success',
        },
        {
          props: { variant: 'ghost', color: 'success' },
          children: 'Hide',
          label: 'ghost · success',
        },
        {
          props: { variant: 'soft', color: 'warning' },
          children: 'View traffic',
          label: 'soft · warning',
        },
        {
          props: { variant: 'ghost', color: 'warning' },
          children: 'Snooze',
          label: 'ghost · warning',
        },
        {
          props: { variant: 'soft', color: 'error', icon: 'refresh' },
          children: 'Retry',
          label: 'soft · error',
        },
        {
          props: { variant: 'ghost', color: 'error' },
          children: 'Show objects',
          label: 'ghost · error',
        },
      ],
    },
    {
      title: 'Every variant in every state',
      description:
        'One line per pair of variant and colour: at rest, `loading`, `disabled`. Set `loading` while the action runs: the label stays, a spinner takes the icon’s place and clicks are ignored; it is not dimmed, even when its own `disabled` or a disabled `CForm` turns it off too. `disabled` for an action that cannot run now.',
      items: [],
      live: { component: ButtonStates, source: buttonStatesSource },
    },
    {
      title: 'Sizes',
      description:
        '`md` follows the density chosen in the header; the others are fixed. `xs` (26) is for table rows only. `sm` (30) and `md` are for a mouse; `lg` (44) for a prominent action; where a finger is the input use `touch`, at least 44 high.',
      items: [
        {
          props: { size: 'xs', icon: 'refresh' },
          children: 'Retry',
          label: 'xs · 26',
        },
        {
          props: { size: 'sm', icon: 'refresh' },
          children: 'Retry',
          label: 'sm · 30',
        },
        {
          props: { size: 'md', icon: 'refresh' },
          children: 'Retry',
          label: 'md · density',
        },
        {
          props: { size: 'lg', icon: 'refresh' },
          children: 'Retry',
          label: 'lg · 44',
        },
        {
          props: { size: 'touch', icon: 'refresh' },
          children: 'Retry',
          label: 'touch · 44+',
        },
      ],
    },
    {
      title: 'Icon-only',
      description:
        'Pass an `icon` by name (or fill the `icon` slot with your own artwork) and leave the default slot empty: the button becomes a square. `label` is then required: it names the button for a screen reader and shows as its tooltip.',
      items: [
        {
          props: { size: 'xs', label: 'Export', icon: 'export' },
          label: 'xs',
        },
        {
          props: { size: 'sm', label: 'Export', icon: 'export' },
          label: 'sm',
        },
        {
          props: { size: 'md', label: 'Export', icon: 'export' },
          label: 'md',
        },
        {
          props: { size: 'lg', label: 'Export', icon: 'export' },
          label: 'lg',
        },
        {
          props: { variant: 'soft', label: 'Export', icon: 'export' },
          label: 'tertiary',
        },
        {
          props: { variant: 'ghost', label: 'Export', icon: 'export' },
          label: 'ghost',
        },
        {
          props: { variant: 'solid', label: 'Export', icon: 'export' },
          label: 'primary',
        },
      ],
    },
    {
      title: 'Text from label',
      description:
        'With no icon and an empty default slot, `label` is the button’s text, as the slot’s would be. Give it an `icon` and it is icon-only again: `label` names it and shows as its tooltip.',
      items: [
        { props: { variant: 'solid', label: 'Add cluster' } },
        { props: { label: 'Cancel' } },
        { props: { variant: 'outline', color: 'error', label: 'Remove' } },
      ],
    },
    {
      title: 'Navigation',
      description:
        'For a button that goes somewhere, give `to` (a page of the app) or `href` (an address outside it): it becomes a link, so cmd-click opens a new tab and its address can be copied. `disabled` turns it into a plain disabled button.',
      items: [
        {
          props: { href: 'CButton', variant: 'outline' },
          children: 'Open cluster',
          label: 'href',
        },
        {
          props: { href: 'CButton', variant: 'link' },
          children: 'View logs',
          label: 'href · link',
        },
        {
          props: { href: 'CButton', disabled: true },
          children: 'Open cluster',
          label: 'disabled',
        },
      ],
    },
    {
      title: 'Block',
      description:
        '`block` fills its row: form footers, drawers, narrow columns.',
      items: [{ props: { variant: 'solid', block: true }, children: 'Save' }],
    },
  ],
};
