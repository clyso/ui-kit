import { CAvatar } from '../../src';
import AvatarAccount from './live/AvatarAccount.vue';
import avatarAccountSource from './live/AvatarAccount.vue?raw';
import AvatarPeople from './live/AvatarPeople.vue';
import avatarPeopleSource from './live/AvatarPeople.vue?raw';
import type { ComponentDemo } from '../types';

// A picture drawn here, so the page loads nothing from outside.
const PICTURE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#8a9a5b"/><circle cx="20" cy="16" r="7" fill="#f4f1ea"/><path d="M6 40c2-9 8-13 14-13s12 4 14 13z" fill="#f4f1ea"/></svg>',
)}`;

// Not a picture at all: the letters take its place.
const BROKEN = 'data:image/svg+xml,not-a-picture';

export const cAvatarDemo: ComponentDemo = {
  name: 'CAvatar',
  summary:
    'Initials, or a picture, in a circle or a rounded square. A picture that does not load gives its place back to the letters. Named by `name`, or hidden with `decorative` when the name is written beside it.',
  component: CAvatar,
  playgroundProps: { name: 'Camila Ortega' },
  examples: [
    {
      title: 'Shapes',
      description:
        '`circle` (the default) or `square` with rounded corners. Two shapes can tell two kinds apart: people and bots, people and teams.',
      items: [
        { props: { name: 'Camila Ortega' }, label: 'circle' },
        { props: { name: 'Camila Ortega', shape: 'square' }, label: 'square' },
      ],
    },
    {
      title: 'Sizes',
      description:
        '`xs` 16 inside a chip in prose, `sm` 24 in a dense row, `md` 32 (the default), `lg` 40 on a profile.',
      items: [
        { props: { name: 'Camila Ortega', size: 'xs' }, label: 'xs' },
        { props: { name: 'Camila Ortega', size: 'sm' }, label: 'sm' },
        { props: { name: 'Camila Ortega' }, label: 'md' },
        { props: { name: 'Camila Ortega', size: 'lg' }, label: 'lg' },
        {
          props: { name: 'Camila Ortega', size: 'xs', shape: 'square' },
          label: 'xs',
        },
        {
          props: { name: 'Camila Ortega', size: 'sm', shape: 'square' },
          label: 'sm',
        },
        { props: { name: 'Camila Ortega', shape: 'square' }, label: 'md' },
        {
          props: { name: 'Camila Ortega', size: 'lg', shape: 'square' },
          label: 'lg',
        },
      ],
    },
    {
      title: 'A picture',
      description:
        '`src` for a picture. While it loads, and if it fails, the letters show in its place.',
      items: [
        { props: { name: 'Tobias Weber', src: PICTURE }, label: 'loaded' },
        { props: { name: 'Tobias Weber', src: BROKEN }, label: 'failed' },
        {
          props: { name: 'Tobias Weber', src: PICTURE, shape: 'square' },
          label: 'square',
        },
      ],
    },
    {
      title: 'Letters',
      description:
        'Taken from `name`: the first letters of its first two words. `initials` when the name gives poor ones.',
      items: [
        { props: { name: 'Camila Ortega' }, label: 'from the name' },
        { props: { name: 'flux-cd' }, label: 'one word' },
        { props: { name: 'flux-cd', initials: 'FX' }, label: '`initials`' },
      ],
    },
    {
      title: 'Beside a name',
      description:
        'Where the name is written beside it, `decorative` hides the avatar from screen readers, so the name is not read twice. Here the app draws people round and bots square.',
      items: [],
      live: { component: AvatarPeople, source: avatarPeopleSource },
    },
    {
      title: 'The account menu',
      description:
        '`clickable` makes the avatar a button, named by `name`: put it in a `CDropdown` as the trigger. `href` makes it a link to a profile instead.',
      items: [],
      live: { component: AvatarAccount, source: avatarAccountSource },
    },
  ],
};
