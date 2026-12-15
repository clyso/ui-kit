import { CButton, ICON_NAMES } from '../../src';
import ButtonLink from './live/ButtonLink.vue';
import buttonLinkSource from './live/ButtonLink.vue?raw';
import ButtonStates from './live/ButtonStates.vue';
import buttonStatesSource from './live/ButtonStates.vue?raw';
import type { ComponentDemo } from '../types';

export const cButtonDemo: ComponentDemo = {
  name: 'CButton',
  summary:
    'A button starts an action, such as saving a form or opening a dialog. Label it with a verb in sentence case (“Add cluster”), not with a noun phrase. Most buttons use the default `outline` look; give only the main action of each visible region the `solid` look. An `icon` can stand before the label. With `to` or `href`, the button becomes a link that goes to another page.',
  component: CButton,
  children: 'Add cluster',
  // A width to fill, so `block` shows; a button without it keeps its own.
  playgroundStyle: 'width: 320px; max-width: 100%',
  propOptions: { icon: ICON_NAMES },
  examples: [
    {
      title: 'Variants and colours',
      description:
        '`variant` sets how the button looks, and `color` sets what it means. Use `solid` for the main action of a region; `outline` is the default. `soft` is quieter than `outline` but still looks like a button, such as Copy beside a value. Use `ghost` in dense rows and toolbars. `link` is a quiet grey action beside other content, such as Show details or View all; with `color="primary"`, it becomes a link inside a sentence, in the link colour. `color="error"` marks a destructive action: `solid` for the final “delete it forever” step, with never more than one in view, and `outline` for a quieter one.',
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
        'A button with `variant="link" color="primary"` sits inside a line of text and takes the size of that text. With `href` or `to`, it renders as an `<a>`; without them, as a `<button>`.',
      items: [],
      live: { component: ButtonLink, source: buttonLinkSource },
    },
    {
      title: 'In a status colour',
      description:
        '`soft` and `ghost` buttons also come in `info`, `success`, `warning` and `error`. Use them for an action about something in that status. In the `#actions` slot of a `CAlert`, they take the alert’s colour on their own; set `color` only to make one of them differ (`neutral` keeps it grey). On `soft` and `ghost`, `error` is the colour of a failure, not of a destructive action: use it for Retry, not for Delete. `solid`, `outline` and `link` buttons keep their own colours.',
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
        'Each line shows one pair of variant and colour: at rest, `loading` and `disabled`. Set `loading` while the action runs: the label stays, a spinner replaces the icon, and clicks are ignored. A loading button is not dimmed, even when its own `disabled` or a disabled `CForm` also turns it off. Set `disabled` when the action cannot run right now.',
      items: [],
      live: { component: ButtonStates, source: buttonStatesSource },
    },
    {
      title: 'Sizes',
      description:
        '`md` follows the density chosen in the header; the other sizes are fixed. Use `xs` (26 px) only in table rows. `sm` (30 px) and `md` suit a mouse, and `lg` (44 px) suits a prominent action. Where the user taps with a finger, use `touch`, which is at least 44 px high.',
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
        'Pass an `icon` by name, or put your own artwork in the `icon` slot, and leave the default slot empty: the button becomes a square. `label` is then required. It gives the button its name for screen readers and shows as its tooltip.',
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
      title: 'Text from the label prop',
      description:
        'When the button has no icon and an empty default slot, `label` becomes its text, just like text in the slot. Add an `icon`, and the button is icon-only again: `label` then names it and shows as its tooltip.',
      items: [
        { props: { variant: 'solid', label: 'Add cluster' } },
        { props: { label: 'Cancel' } },
        { props: { variant: 'outline', color: 'error', label: 'Remove' } },
      ],
    },
    {
      title: 'Show and hide content',
      description:
        'Set `disclosure` on a button that shows and hides content below it, such as advanced settings. A chevron after the label points `down` while the content is hidden and `up` while it is shown, and `aria-expanded` tells screen readers the same. Switch the value when the user clicks, and set `aria-controls` to the id of the content.',
      items: [
        {
          props: { disclosure: 'down' },
          children: 'Advanced settings',
          label: 'down · hidden',
        },
        {
          props: { disclosure: 'up' },
          children: 'Advanced settings',
          label: 'up · shown',
        },
        {
          props: { variant: 'link', disclosure: 'down' },
          children: 'Show details',
          label: 'link · down',
        },
      ],
    },
    {
      title: 'Navigation',
      description:
        'For a button that takes the user somewhere, set `to` (a page of the app) or `href` (an address outside the app). The button then becomes a real link, so cmd-click opens it in a new tab and its address can be copied. A `disabled` link button becomes a plain disabled button.',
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
      title: 'Full width',
      description:
        'With `block`, the button fills the width of its container. Use it in form footers, drawers and narrow columns.',
      items: [{ props: { variant: 'solid', block: true }, children: 'Save' }],
    },
  ],
};
