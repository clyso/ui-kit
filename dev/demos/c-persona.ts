import { CPersona } from '../../src';
import PersonaProse from './live/PersonaProse.vue';
import personaProseSource from './live/PersonaProse.vue?raw';
import type { ComponentDemo } from '../types';
import { BROKEN, PHOTOS } from './photos';

export const cPersonaDemo: ComponentDemo = {
  name: 'CPersona',
  summary:
    'A person or a bot named inline: an avatar and the `name` in a chip, in a sentence, a table cell or a list. With `href` the chip is a link (their profile, the record they made); `bot` marks automation.',
  component: CPersona,
  playgroundProps: { name: 'Camila Ortega', href: '#' },
  examples: [
    {
      title: 'Person and bot',
      description:
        '`bot` draws the avatar in the bot colour, and a screen reader hears "bot" after the name.',
      items: [
        { props: { name: 'Camila Ortega' }, label: 'person' },
        { props: { name: 'flux-cd', initials: 'FX', bot: true }, label: 'bot' },
      ],
    },
    {
      title: 'A picture',
      description:
        '`src` puts a picture in the avatar. While it loads, and if it fails, the letters show in its place.',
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
        'With `href` the chip is a link and highlights on hover; without, it is plain text.',
      items: [
        { props: { name: 'Camila Ortega', href: '#' }, label: 'href' },
        { props: { name: 'Camila Ortega' }, label: 'no href' },
      ],
    },
    {
      title: 'Initials and text',
      description:
        '`initials` sets the avatar’s letters; the default slot replaces the shown text, the avatar still takes `name`.',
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
        'In a narrow place the name is cut short; the tooltip shows it whole.',
      items: [
        {
          props: { name: 'replication-controller-frankfurt-1', bot: true },
          label: 'cut at 160 px',
          context: { style: 'width: 160px' },
        },
      ],
    },
    {
      title: 'In text',
      description: 'Inside a sentence it keeps to the line.',
      items: [],
      live: { component: PersonaProse, source: personaProseSource },
    },
  ],
};
