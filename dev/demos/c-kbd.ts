import { CKbd } from '../../src';
import KbdInPlace from './live/KbdInPlace.vue';
import kbdInPlaceSource from './live/KbdInPlace.vue?raw';
import KbdInText from './live/KbdInText.vue';
import kbdInTextSource from './live/KbdInText.vue?raw';
import KbdPlatforms from './live/KbdPlatforms.vue';
import kbdPlatformsSource from './live/KbdPlatforms.vue?raw';
import type { ComponentDemo } from '../types';

export const cKbdDemo: ComponentDemo = {
  name: 'CKbd',
  summary:
    'A keyboard shortcut, shown as keys: `keys="mod+k"` is ⌘ K on a Mac and Ctrl K on Windows and Linux. `+` joins keys pressed together, a space separates steps (`g c`). A screen reader hears the key names ("Command K"), not the glyphs. A key takes the size of the text it sits in.',
  component: CKbd,
  playgroundProps: { keys: 'mod+k' },
  propOptions: { platform: ['auto', 'mac', 'other'] },
  examples: [
    {
      title: 'In text',
      description:
        'Next to the words that say what the keys do. Steps pressed one after the other read "then".',
      items: [],
      live: { component: KbdInText, source: kbdInTextSource },
    },
    {
      title: 'Mac and the rest',
      description:
        '`mod` is ⌘ on a Mac and Ctrl elsewhere; a Mac’s modifiers go in Apple’s order (⌃ ⌥ ⇧ ⌘) whatever order they were written in. `platform` fixes the keyboard, for docs that show both.',
      items: [],
      live: { component: KbdPlatforms, source: kbdPlatformsSource },
    },
    {
      title: 'In a field, a tooltip, a row of hints',
      description:
        'In a `CInput`’s `#suffix` as an inert hint, in a tooltip after the action’s name. `plain` shows the keys as text, for a row of hints or a menu; the default slot takes keys of your own (`↑ ↓`).',
      items: [],
      live: { component: KbdInPlace, source: kbdInPlaceSource },
    },
  ],
};
