import { CPersona } from '../../src';
import PersonaProse from './live/PersonaProse.vue';
import personaProseSource from './live/PersonaProse.vue?raw';
import type { ComponentDemo } from '../types';
import { BROKEN, PHOTOS } from './photos';

export const cPersonaDemo: ComponentDemo = {
  name: 'CPersona',
  summary:
    'A persona shows a person or a bot as a small avatar followed by the name, in one line. Use it wherever you mention who did something: in a sentence, a table cell or a list. Set `name`; the avatar’s initials are taken from it. Add `href` to make the persona a link, for example to the person’s profile, and `bot` when it is an automation rather than a person.',
  component: CPersona,
  playgroundProps: { name: 'Camila Ortega', href: '#' },
  examples: [
    {
      title: 'Person and bot',
      description:
        'With `bot`, the avatar takes the bot colour, and screen readers read “bot” after the name.',
      items: [
        { props: { name: 'Camila Ortega' }, label: 'person' },
        { props: { name: 'flux-cd', initials: 'FX', bot: true }, label: 'bot' },
      ],
    },
    {
      title: 'A picture',
      description:
        'Set `src` to show a picture in the avatar. While the picture loads, or if it fails to load, the initials show in its place.',
      items: [
        {
          props: { name: 'Camila Ortega', src: PHOTOS.camila },
          label: 'loaded',
        },
        {
          props: { name: 'Tobias Weber', src: PHOTOS.tobias, href: '#' },
          label: 'link',
        },
        { props: { name: 'Robin Keller', src: BROKEN }, label: 'failed' },
      ],
    },
    {
      title: 'Link or plain',
      description:
        'With `href`, the persona is a link and is highlighted on hover. Without it, the persona is plain text.',
      items: [
        { props: { name: 'Camila Ortega', href: '#' }, label: 'href' },
        { props: { name: 'Camila Ortega' }, label: 'no href' },
      ],
    },
    {
      title: 'Own initials and text',
      description:
        '`initials` sets the letters in the avatar. Text in the default slot is shown instead of the name, while the avatar still uses `name`.',
      items: [
        { props: { name: 'Camila Ortega' }, label: 'from the name' },
        { props: { name: 'Camila Ortega', initials: 'CM' }, label: 'initials' },
        {
          props: { name: 'Camila Ortega' },
          children: 'C. Ortega',
          label: 'own text',
        },
      ],
    },
    {
      title: 'A long name',
      description:
        'When there is not enough room, the name is cut short with an ellipsis. Hover it to see the full name in a tooltip.',
      items: [
        {
          props: { name: 'replication-controller-frankfurt-1', bot: true },
          label: 'cut at 160 px',
          context: { style: 'width: 160px' },
        },
      ],
    },
    {
      title: 'Inside a sentence',
      description:
        'Inside a sentence, a persona stays on the line, aligned with the words around it.',
      items: [],
      live: { component: PersonaProse, source: personaProseSource },
    },
  ],
};
