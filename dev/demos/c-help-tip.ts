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
    'A quiet "?" beside a label that explains it on demand: hover, a click or Enter opens a sentence or three, Esc closes it. Give the text in `content`, or in `#content` for a link. Name it after what it helps with (`aria-label="Help: quota"`) where there are several. Never put there what the user needs to fill a form: that is a field’s `hint`, always shown.',
  component: CHelpTip,
  scene: HelpTipScene,
  playgroundProps: {
    content:
      'How the pool’s data is split across the disks. The count can grow, never shrink.',
  },
  examples: [
    {
      title: 'Beside a field’s label',
      description:
        'In `CField`’s `#label-after` slot, right after the label and outside it: inside `#label`, "Help" would join the field’s own name. The field’s `hint` under it stays for what the user must know; the help only explains.',
      items: [],
      live: { component: HelpTipField, source: helpTipFieldSource },
    },
    {
      title: 'Beside a card’s title or a stat’s label',
      description:
        'After the text, never in the card’s corner, where its actions go. `placement` opens it where there is room.',
      items: [],
      live: { component: HelpTipStat, source: helpTipStatSource },
    },
    {
      title: 'With a link',
      description:
        'The default slot takes the help with markup: a link to the docs, a key. `width` gives a longer text room.',
      items: [],
      live: { component: HelpTipLink, source: helpTipLinkSource },
    },
    {
      title: 'Placement',
      description:
        '`placement` from the button: `top` by default, any of the twelve sides and ends.',
      items: (['top', 'bottom', 'left', 'right'] as const).map((placement) => ({
        props: { placement, content: 'Counted on raw space.' },
        label: placement,
      })),
    },
  ],
};
