import { CPlayer } from '../../src';
import PlayerReplay from './live/PlayerReplay.vue';
import playerReplaySource from './live/PlayerReplay.vue?raw';
import PlayerScene from './live/PlayerScene.vue';
import type { ComponentDemo } from '../types';

const LABEL = 'Session recording';

export const cPlayerDemo: ComponentDemo = {
  name: 'CPlayer',
  summary:
    'A player is a row of controls for replaying a recording, such as a session recording or a terminal recording. Place it right under the recording. The player does not play anything itself; your app does. Bind `v-model:current-time` and `v-model:playing`, set `duration`, and while `playing` is `true`, move the time forward with your own clock. The player changes these values when the user presses Play or jumps to another place, and it stops at the end. Play, the timeline and the time are always shown; hovering over the timeline shows the time at that point. The speed menu and the buttons that jump to the start, back, forward and to the end are each turned on by their own prop. While the focus is in the player, [[space]] or [[k]] plays and pauses, [[j]] and [[l]] jump back and forward by `skip-step`, [[left]] and [[right]] by 5 seconds, [[home]] and [[end]] to the start and the end, and [[0]]–[[9]] to 0–90 % of the recording. Do not start playback automatically; let the user press Play.',
  component: CPlayer,
  scene: PlayerScene,
  playgroundStyle: 'width: min(720px, 100%)',
  playgroundProps: {
    duration: 95,
    currentTime: 32,
    playing: false,
    playbackRate: 1,
    ariaLabel: LABEL,
  },
  playgroundModels: ['currentTime', 'playing', 'playbackRate'],
  examples: [
    {
      title: 'A terminal recording',
      description:
        'The app keeps the time and draws the recording for it. Here a `CTerminal` above the player shows the lines printed up to `current-time`. While `playing` is `true`, a clock moves `current-time` forward by the time passed, multiplied by `playback-rate`. At the end, the player sets `playing` to `false`; Play then becomes Replay and starts again from 0. Give the player the recording’s name with `aria-label`.',
      items: [],
      live: { component: PlayerReplay, source: playerReplaySource },
    },
    {
      title: 'States',
      description:
        'Play becomes Pause while `playing` is `true`, and Replay at the end. A screen reader reads the timeline’s position in words, such as "12 seconds of 30 seconds". For a recording of an hour or longer, the time also shows hours.',
      items: [
        {
          props: { duration: 30, ariaLabel: LABEL },
          label: 'At the start',
          block: true,
        },
        {
          props: { duration: 30, currentTime: 12, ariaLabel: LABEL },
          label: 'Part-way, paused',
          block: true,
        },
        {
          props: {
            duration: 30,
            currentTime: 12,
            playing: true,
            ariaLabel: LABEL,
          },
          label: 'Playing',
          block: true,
        },
        {
          props: { duration: 30, currentTime: 30, ariaLabel: LABEL },
          label: 'At the end',
          block: true,
        },
        {
          props: { duration: 4520, currentTime: 1835, ariaLabel: LABEL },
          label: 'An hour or more',
          block: true,
        },
      ],
    },
    {
      title: 'Optional controls',
      description:
        'Each optional control is turned on by its own prop, and the controls that are off take no space. The buttons always come in the same order: go to start, back, Play, forward, go to end. A short recording, under a minute, needs only Play. A long one benefits from `show-skip` and `show-speed`. `show-start` and `show-end` help to compare the first and the last state. When the player is 480 px wide or less and shows the skip buttons, or both the start and the end buttons, the timeline and the time move to their own row above the buttons.',
      items: [
        {
          props: { duration: 300, currentTime: 96, showSkip: true },
          label: 'show-skip',
          block: true,
        },
        {
          props: {
            duration: 300,
            currentTime: 96,
            showStart: true,
            showEnd: true,
          },
          label: 'show-start, show-end',
          block: true,
        },
        {
          props: { duration: 300, currentTime: 96, showSpeed: true },
          label: 'show-speed',
          block: true,
        },
        {
          props: {
            duration: 300,
            currentTime: 96,
            showStart: true,
            showSkip: true,
            showEnd: true,
            showSpeed: true,
          },
          label: 'All of them',
          block: true,
        },
      ],
    },
    {
      title: 'Skip step and speeds',
      description:
        '`skip-step` sets how many seconds the back and forward buttons and the [[j]] and [[l]] keys jump; the default is 10. `playback-rates` lists the speeds offered in the speed menu, which opens above the button. `v-model:playback-rate` holds the chosen speed.',
      items: [
        {
          props: {
            duration: 1800,
            currentTime: 640,
            showSkip: true,
            skipStep: 30,
            showSpeed: true,
            playbackRates: [1, 2, 4, 8],
          },
          label: 'skip-step 30, playback-rates 1, 2, 4, 8',
          block: true,
        },
      ],
    },
    {
      title: 'Touch',
      description:
        '`size="touch"` makes every button and the timeline’s thumb a 44 px target, for a screen used with a finger.',
      items: [
        {
          props: {
            duration: 120,
            currentTime: 40,
            showSkip: true,
            showSpeed: true,
            size: 'touch',
          },
          context: { style: 'width: 360px; max-width: 100%' },
        },
      ],
    },
  ],
};
