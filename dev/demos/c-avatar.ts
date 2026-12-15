import { CAvatar } from '../../src';
import AvatarAccount from './live/AvatarAccount.vue';
import avatarAccountSource from './live/AvatarAccount.vue?raw';
import AvatarGroups from './live/AvatarGroups.vue';
import avatarGroupsSource from './live/AvatarGroups.vue?raw';
import AvatarPeople from './live/AvatarPeople.vue';
import AvatarStatus from './live/AvatarStatus.vue';
import avatarStatusSource from './live/AvatarStatus.vue?raw';
import avatarPeopleSource from './live/AvatarPeople.vue?raw';
import type { ComponentDemo } from '../types';
import { BROKEN, PHOTOS } from './photos';

export const cAvatarDemo: ComponentDemo = {
  name: 'CAvatar',
  summary:
    'An avatar is a small picture or the initials of a person, a bot or a team, shown in a circle or a rounded square. Use it next to a name in lists, comments and headers, so the user can recognise who is who at a glance. Set `name`: the initials are taken from it, and screen readers read it. Add `src` for a photo; while it loads, or if it fails to load, the initials show instead. When the name is already written next to the avatar, add `decorative` so that screen readers do not read the name twice. To show several people in one row, use `CAvatarGroup`.',
  component: CAvatar,
  parts: ['CAvatarGroup'],
  playgroundProps: { name: 'Camila Ortega' },
  examples: [
    {
      title: 'Shapes',
      description:
        '`shape` is `circle` (the default) or `square` with rounded corners. You can use the two shapes to tell two kinds apart, such as people and bots, or people and teams.',
      items: [
        { props: { name: 'Camila Ortega' }, label: 'circle' },
        { props: { name: 'Camila Ortega', shape: 'square' }, label: 'square' },
      ],
    },
    {
      title: 'Sizes',
      description:
        '`size` sets the size in pixels: `xs` is 16, for a chip inside text; `sm` is 24, for a dense row; `md` is 32 (the default); `lg` is 40, for a profile.',
      items: [
        { props: { name: 'Camila Ortega', size: 'xs' }, label: 'xs · 16' },
        { props: { name: 'Camila Ortega', size: 'sm' }, label: 'sm · 24' },
        { props: { name: 'Camila Ortega' }, label: 'md · 32' },
        { props: { name: 'Camila Ortega', size: 'lg' }, label: 'lg · 40' },
        {
          props: { name: 'flux-cd', size: 'xs', shape: 'square' },
          label: 'xs, square',
        },
        {
          props: { name: 'flux-cd', size: 'sm', shape: 'square' },
          label: 'sm, square',
        },
        { props: { name: 'flux-cd', shape: 'square' }, label: 'md, square' },
        {
          props: { name: 'flux-cd', size: 'lg', shape: 'square' },
          label: 'lg, square',
        },
      ],
    },
    {
      title: 'A picture',
      description:
        'Set `src` to show a picture. While the picture loads, or if it fails to load, the initials show in its place.',
      items: [
        {
          props: { name: 'Camila Ortega', src: PHOTOS.camila },
          label: 'loaded',
        },
        { props: { name: 'Tobias Weber', src: BROKEN }, label: 'failed' },
        {
          props: { name: 'Robin Keller', src: PHOTOS.robin, shape: 'square' },
          label: 'square',
        },
        {
          props: { name: 'Tobias Weber', src: PHOTOS.tobias, size: 'lg' },
          label: 'lg',
        },
      ],
    },
    {
      title: 'Initials',
      description:
        'The initials are the first letters of the first two words of `name`. When they come out badly, set them yourself with `initials`. Without a name and without initials, the avatar shows a person icon, for someone who is not known yet.',
      items: [
        { props: { name: 'Camila Ortega' }, label: 'from the name' },
        { props: { name: 'flux-cd' }, label: 'one word' },
        { props: { name: 'flux-cd', initials: 'FX' }, label: '`initials`' },
        { props: { decorative: true }, label: 'no name' },
      ],
    },
    {
      title: 'Next to a name',
      description:
        'When the name is written next to the avatar, add `decorative`. It hides the avatar from screen readers, so the name is not read twice. In this example, people are round and bots are square.',
      items: [],
      live: { component: AvatarPeople, source: avatarPeopleSource },
    },
    {
      title: 'Online status',
      description:
        'To show a status such as online or away, wrap the avatar in a `CBadge` with `dot`. Screen readers do not read the dot, so also put the status into the avatar’s `name`, for example “Camila Ortega, online”.',
      items: [],
      live: { component: AvatarStatus, source: avatarStatusSource },
    },
    {
      title: 'A group',
      description:
        '`CAvatarGroup` shows the people from `items` as a row of overlapping avatars. `max` limits how many circles the row has: the people who do not fit are shown as one `+N` circle, and its tooltip lists their names. The `+N` can also be reached with [[tab]]. An item can set its own `shape`, for example a square bot among round people.',
      items: [],
      live: { component: AvatarGroups, source: avatarGroupsSource },
    },
    {
      title: 'The account menu',
      description:
        'With `clickable`, the avatar becomes a button whose accessible name is `name`. Use it as the trigger of a `CDropdown`, as in this account menu. With `href`, the avatar becomes a link instead, for example to a profile page.',
      items: [],
      live: { component: AvatarAccount, source: avatarAccountSource },
    },
  ],
};
