import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import CPlayer from '../CPlayer.vue';
import { ICONS } from '../../../icons/icons';

let wrapper: VueWrapper | undefined;

afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
});

/** A player whose models follow what it emits, as `v-model` does. */
function mountPlayer(props: Record<string, unknown> = {}): VueWrapper {
  const mounted: VueWrapper = mount(CPlayer, {
    attachTo: document.body,
    props: {
      duration: 30,
      ...props,
      'onUpdate:currentTime': (currentTime: number) =>
        void mounted.setProps({ currentTime }),
      'onUpdate:playing': (playing: boolean) =>
        void mounted.setProps({ playing }),
      'onUpdate:playbackRate': (playbackRate: number) =>
        void mounted.setProps({ playbackRate }),
    },
  });

  wrapper = mounted;

  return mounted;
}

const button = (player: VueWrapper, name: string) =>
  player.find(`button[aria-label="${name}"]`);

const times = (player: VueWrapper) =>
  (player.emitted('update:currentTime') ?? []).map(([time]) => time);

describe('CPlayer', () => {
  it('is a labelled region with Play, the timeline and the time', () => {
    const player = mountPlayer({ currentTime: 12 });

    expect(player.attributes('role')).toBe('region');
    expect(player.attributes('aria-label')).toBe('Recording');
    expect(button(player, 'Play').exists()).toBe(true);
    expect(player.find('.c-player__time').text()).toBe('0:12 / 0:30');

    const timeline = player.find('[role="slider"]');

    expect(timeline.attributes('aria-label')).toBe('Seek');
    expect(timeline.attributes('aria-valuemax')).toBe('30');
    expect(timeline.attributes('aria-valuetext')).toBe(
      '12 seconds of 30 seconds',
    );
  });

  it('takes its name from aria-label', () => {
    const player = mountPlayer({ ariaLabel: 'Session recording' });

    expect(player.attributes('aria-label')).toBe('Session recording');
  });

  it('reads hours and minutes in words and shows them on the clock', () => {
    const player = mountPlayer({ duration: 3725, currentTime: 61 });

    expect(player.find('.c-player__time').text()).toBe('0:01:01 / 1:02:05');
    expect(player.find('[role="slider"]').attributes('aria-valuetext')).toBe(
      '1 minute 1 second of 1 hour 2 minutes 5 seconds',
    );
  });

  it('turns Play into Pause, and back', async () => {
    const player = mountPlayer();

    await button(player, 'Play').trigger('click');
    expect(player.emitted('update:playing')!.at(-1)).toEqual([true]);
    expect(button(player, 'Pause').exists()).toBe(true);

    await button(player, 'Pause').trigger('click');
    expect(player.emitted('update:playing')!.at(-1)).toEqual([false]);
  });

  it('stops at the end, then replays from the start', async () => {
    const player = mountPlayer({ playing: true, currentTime: 29 });

    await player.setProps({ currentTime: 30 });
    await flushPromises();
    expect(player.emitted('update:playing')!.at(-1)).toEqual([false]);

    const replay = button(player, 'Replay');

    expect(replay.exists()).toBe(true);
    await replay.trigger('click');
    expect(times(player).at(-1)).toBe(0);
    expect(player.emitted('update:playing')!.at(-1)).toEqual([true]);
  });

  it('shows no optional control unless asked', () => {
    const player = mountPlayer();

    expect(player.findAll('button:not([role="slider"])')).toHaveLength(1);
    expect(button(player, 'Go to start').exists()).toBe(false);
    expect(button(player, 'Back 10 seconds').exists()).toBe(false);
    expect(player.find('.c-player__speed').exists()).toBe(false);
  });

  it('puts the optional controls in their order, each jumping', async () => {
    const player = mountPlayer({
      currentTime: 15,
      showStart: true,
      showSkip: true,
      skipStep: 5,
      showEnd: true,
    });

    const names = player
      .findAll('.c-player__buttons button')
      .map((one) => one.attributes('aria-label'));

    expect(names).toEqual([
      'Go to start',
      'Back 5 seconds',
      'Play',
      'Forward 5 seconds',
      'Go to end',
    ]);

    await button(player, 'Back 5 seconds').trigger('click');
    expect(times(player).at(-1)).toBe(10);
    await button(player, 'Forward 5 seconds').trigger('click');
    expect(times(player).at(-1)).toBe(15);
    await button(player, 'Go to end').trigger('click');
    expect(times(player).at(-1)).toBe(30);
    await button(player, 'Go to start').trigger('click');
    expect(times(player).at(-1)).toBe(0);
  });

  it('keeps jumps inside the recording', async () => {
    const player = mountPlayer({ currentTime: 3, showSkip: true });

    await button(player, 'Back 10 seconds').trigger('click');
    expect(times(player).at(-1)).toBe(0);
  });

  it('picks a speed from a menu of radio items', async () => {
    const player = mountPlayer({ showSpeed: true });
    const speed = player.find('.c-player__speed');

    expect(speed.text()).toBe('Playback speed 1×');
    expect(speed.attributes('aria-expanded')).toBe('false');

    await speed.trigger('click');
    await flushPromises();
    expect(speed.attributes('aria-expanded')).toBe('true');

    const items = [
      ...document.querySelectorAll<HTMLElement>('[role="menuitemradio"]'),
    ];

    expect(items.map((item) => item.textContent?.trim())).toEqual([
      '0.5×',
      '1×',
      '1.5×',
      '2×',
    ]);
    expect(items[1]!.getAttribute('aria-checked')).toBe('true');

    items[3]!.click();
    await flushPromises();
    expect(player.emitted('update:playbackRate')!.at(-1)).toEqual([2]);
    expect(player.find('.c-player__speed').text()).toBe('Playback speed 2×');
  });

  it('offers the speeds given', async () => {
    const player = mountPlayer({ showSpeed: true, playbackRates: [1, 4, 8] });

    await player.find('.c-player__speed').trigger('click');
    await flushPromises();

    expect(
      [...document.querySelectorAll('[role="menuitemradio"]')].map((item) =>
        item.textContent?.trim(),
      ),
    ).toEqual(['1×', '4×', '8×']);
  });

  describe('keys', () => {
    it('plays and pauses with Space and K, on the timeline too', async () => {
      const player = mountPlayer();
      const timeline = player.find('[role="slider"]');

      await timeline.trigger('keydown', { key: ' ' });
      expect(player.emitted('update:playing')!.at(-1)).toEqual([true]);

      await timeline.trigger('keydown', { key: 'k' });
      expect(player.emitted('update:playing')!.at(-1)).toEqual([false]);
    });

    it('leaves Space to a button', async () => {
      const player = mountPlayer({ showSkip: true });

      await button(player, 'Back 10 seconds').trigger('keydown', { key: ' ' });
      expect(player.emitted('update:playing')).toBeUndefined();
    });

    it('jumps the skip step with J and L, 5 s with the arrows', async () => {
      const player = mountPlayer({ currentTime: 15 });
      const timeline = player.find('[role="slider"]');

      await timeline.trigger('keydown', { key: 'j' });
      expect(times(player).at(-1)).toBe(5);

      await timeline.trigger('keydown', { key: 'L' });
      expect(times(player).at(-1)).toBe(15);

      await timeline.trigger('keydown', { key: 'ArrowRight' });
      expect(times(player).at(-1)).toBe(20);

      await timeline.trigger('keydown', { key: 'ArrowLeft' });
      expect(times(player).at(-1)).toBe(15);
    });

    it('jumps to a tenth with the digits, to the ends with Home and End', async () => {
      const player = mountPlayer({ currentTime: 15 });
      const play = button(player, 'Play');

      await play.trigger('keydown', { key: '3' });
      expect(times(player).at(-1)).toBe(9);

      await play.trigger('keydown', { key: 'End' });
      expect(times(player).at(-1)).toBe(30);

      await play.trigger('keydown', { key: 'Home' });
      expect(times(player).at(-1)).toBe(0);
    });

    it('leaves the arrows to a button and keys with a modifier alone', async () => {
      const player = mountPlayer({ currentTime: 15 });
      const play = button(player, 'Play');

      await play.trigger('keydown', { key: 'ArrowRight' });
      await play.trigger('keydown', { key: 'k', ctrlKey: true });
      expect(player.emitted('update:currentTime')).toBeUndefined();
      expect(player.emitted('update:playing')).toBeUndefined();
    });
  });

  it('skips with rewind and fast-forward icons, not the circular arrow of Replay, in xs buttons', () => {
    const player = mountPlayer({ showSkip: true, showSpeed: true });
    const icons = player
      .findAll('.c-player__buttons svg.c-icon')
      .map((one) => one.element.innerHTML);

    expect(icons).toContain(ICONS.rewind);
    expect(icons).toContain(ICONS['fast-forward']);
    expect(icons).not.toContain(ICONS['skip-back']);
    expect(
      player
        .findAll('.c-player button.c-button')
        .every((one) => one.classes().includes('c-button--xs')),
    ).toBe(true);
  });

  it('gives every button a 44 px target with size touch', () => {
    const player = mountPlayer({ size: 'touch', showSkip: true });

    expect(
      player
        .findAll('.c-player__buttons button')
        .every((one) => one.classes().includes('c-button--touch')),
    ).toBe(true);
    expect(player.find('.c-slider').classes()).toContain('c-slider--touch');
  });
});
