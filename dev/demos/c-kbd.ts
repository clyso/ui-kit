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
    'Kbd shows a keyboard shortcut as keys, such as ⌘ K. Use it to tell the user which keys to press: in help text, in a tooltip, in a menu or next to a field. Write the shortcut in `keys`: join keys that are pressed together with `+`, and separate keys that are pressed one after the other with a space (`g c`). `mod` means ⌘ on a Mac and Ctrl on Windows and Linux, so `keys="mod+k"` shows the right key on every computer. Screen readers read the names of the keys, such as “Command K”, not the symbols. The keys take the size of the text around them.',
  component: CKbd,
  playgroundProps: { keys: 'mod+k' },
  propOptions: { platform: ['auto', 'mac', 'other'] },
  examples: [
    {
      title: 'In text',
      description:
        'Put the keys next to the words that say what they do. Between keys pressed one after the other, the word “then” is shown.',
      items: [],
      live: { component: KbdInText, source: kbdInTextSource },
    },
    {
      title: 'Mac and other computers',
      description:
        '`mod` is ⌘ on a Mac and Ctrl on other computers. On a Mac, the modifier keys are always shown in Apple’s order (⌃ ⌥ ⇧ ⌘), whatever order you write them in. `platform` sets the keyboard to show, for example in docs that show both.',
      items: [],
      live: { component: KbdPlatforms, source: kbdPlatformsSource },
    },
    {
      title: 'In a field, a tooltip, a row of hints',
      description:
        'In a `CInput`, put the keys in the `#suffix` slot as a hint that does nothing when clicked. In a tooltip, put them after the name of the action. `plain` shows the keys as plain text without frames, for a row of hints or a menu. For keys that `keys` cannot describe, such as `↑ ↓`, write them in the default slot.',
      items: [],
      live: { component: KbdInPlace, source: kbdInPlaceSource },
    },
  ],
};
