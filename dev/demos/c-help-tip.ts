import { CHelpTip } from '../../src';
import HelpTipField from './live/HelpTipField.vue';
import helpTipFieldSource from './live/HelpTipField.vue?raw';
import HelpTipScene from './live/HelpTipScene.vue';
import HelpTipLink from './live/HelpTipLink.vue';
import helpTipLinkSource from './live/HelpTipLink.vue?raw';
import HelpTipStat from './live/HelpTipStat.vue';
import helpTipStatSource from './live/HelpTipStat.vue?raw';
import type { ComponentDemo } from '../types';

export const cHelpTipDemo: ComponentDemo = {
  name: 'CHelpTip',
  summary:
    'A help tip is a small, quiet "?" button next to a label that explains the label when the user asks. Pointing at it, clicking it or pressing Enter on it opens one to three sentences of help; Esc closes them. Give the text in `content`, or in the `#content` slot when it needs a link. Where a page has several help tips, name each one after what it explains (`aria-label="Help: quota"`). Never put information the user needs to fill in a form here: that is a field’s `hint`, which is always visible.',
  component: CHelpTip,
  scene: HelpTipScene,
  playgroundProps: {
    content:
      'How the pool’s data is split across the disks. The count can grow, never shrink.',
  },
  examples: [
    {
      title: 'Next to a field’s label',
      description:
        'Put it in the `#label-after` slot of `CField`, right after the label and outside it. Inside `#label`, the word "Help" would become part of the field’s name. The field’s `hint` below stays for what the user must know; the help tip only explains.',
      items: [],
      live: { component: HelpTipField, source: helpTipFieldSource },
    },
    {
      title: 'Next to a card’s title or a stat’s label',
      description:
        'Put it right after the text, never in the corner of the card, where the card’s actions go. Use `placement` to open it where there is room.',
      items: [],
      live: { component: HelpTipStat, source: helpTipStatSource },
    },
    {
      title: 'With a link',
      description:
        'The `#content` slot takes help with markup, such as a link to the docs or a key. `width` gives a longer text more room.',
      items: [],
      live: { component: HelpTipLink, source: helpTipLinkSource },
    },
    {
      title: 'Placement',
      description:
        '`placement` sets where the panel opens from the button: `top` by default, or any of the twelve positions on the four sides.',
      items: (['top', 'bottom', 'left', 'right'] as const).map((placement) => ({
        props: { placement, content: 'Counted on raw space.' },
        label: placement,
      })),
    },
  ],
};
