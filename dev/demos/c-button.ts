import { CButton, ICON_NAMES } from '../../src';
import ButtonLink from './live/ButtonLink.vue';
import buttonLinkSource from './live/ButtonLink.vue?raw';
import ButtonStates from './live/ButtonStates.vue';
import buttonStatesSource from './live/ButtonStates.vue?raw';
import type { ComponentDemo } from '../types';

export const cButtonDemo: ComponentDemo = {
  name: 'CButton',
  summary:
    'Sentence-case verbs, never a noun phrase. One primary per visible region; most buttons are secondary. The icon leads or is absent, never trails.',
  component: CButton,
  children: 'Add cluster',
  // A width to fill, so `block` shows; a button without it keeps its own.
  playgroundStyle: 'width: 320px; max-width: 100%',
  propOptions: { icon: ICON_NAMES },
  examples: [
    {
      title: 'Variants',
      description:
        '`primary` is the main action of a region. `secondary` is the default. `tertiary` is a soft fill with no edge: quieter than `secondary`, still a button (Copy beside a value). `ghost` sits in dense rows and toolbars. `link` reads as a link: inline, with no box of its own. `danger` is the final "delete it forever" step, never more than one in view; `danger-outline` is the quiet destructive button, red at rest so a phone, which has no hover, still warns.',
      items: [
        { props: { variant: 'primary' }, children: 'Add cluster' },
        { props: { variant: 'secondary' }, children: 'Cancel' },
        { props: { variant: 'tertiary' }, children: 'Copy' },
        { props: { variant: 'ghost' }, children: 'Details' },
        { props: { variant: 'link' }, children: 'Show all' },
        { props: { variant: 'danger' }, children: 'Delete' },
        { props: { variant: 'danger-outline' }, children: 'Remove' },
      ],
    },
    {
      title: 'A link in a sentence',
      description:
        '`link` is inline: no padding and no fixed height, so it sits in a line of text. With `href` or `to` it is an `<a>`, without them a `<button>`.',
      items: [],
      live: { component: ButtonLink, source: buttonLinkSource },
    },
    {
      title: 'Every variant in every state',
      description:
        'One line per variant: at rest, loading, disabled. Hover and press change colour only: nothing moves and no shadow appears. Loading keeps the label and puts a spinner where the icon goes; the button is busy, not unavailable, so it is not dimmed. Disabled is dimmed to 40%. In HC every colour is one yellow, so both danger variants also show a cross.',
      items: [],
      live: { component: ButtonStates, source: buttonStatesSource },
    },
    {
      title: 'Sizes',
      description:
        '`md` follows the density chosen in the header; the others are fixed. `xs` (26) is for table rows only. `sm` (30) and `md` are for a mouse; where a finger is the input use `touch`, at least 44 high. Icons grow with the button: 13, 14, 16.',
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
        'Pass an `icon` by name (or fill the `icon` slot with your own artwork) and leave the default slot empty: the button becomes a square. It has no text to read, so `label` is required: it names the button for a screen reader and shows as its tooltip.',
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
          props: { variant: 'tertiary', label: 'Export', icon: 'export' },
          label: 'tertiary',
        },
        {
          props: { variant: 'ghost', label: 'Export', icon: 'export' },
          label: 'ghost',
        },
        {
          props: { variant: 'primary', label: 'Export', icon: 'export' },
          label: 'primary',
        },
      ],
    },
    {
      title: 'Navigation',
      description:
        "A button that goes somewhere is a link underneath: `to` renders vue-router's RouterLink, `href` a plain `<a>`. It opens in a new tab on cmd-click and its address can be copied. Disabled, it becomes a plain disabled button, because there is nowhere to go.",
      items: [
        {
          props: { href: '/CButton', variant: 'secondary' },
          children: 'Open cluster',
          label: 'href',
        },
        {
          props: { href: '/CButton', variant: 'link' },
          children: 'View logs',
          label: 'href · link',
        },
        {
          props: { href: '/CButton', disabled: true },
          children: 'Open cluster',
          label: 'disabled',
        },
      ],
    },
    {
      title: 'Block',
      description: 'Fills its row: form footers, drawers, narrow columns.',
      items: [{ props: { variant: 'primary', block: true }, children: 'Save' }],
    },
  ],
};
