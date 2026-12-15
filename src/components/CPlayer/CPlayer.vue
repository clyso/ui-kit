<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useLocale } from '../../i18n/useLocale';
  import CButton from '../CButton/CButton.vue';
  import CDropdown from '../CDropdown/CDropdown.vue';
  import CSlider from '../CSlider/CSlider.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`, the region.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /** The length of the recording in seconds. */
    duration: number;

    /**
     * Shows the speed button. It opens a menu above the button with the
     * speeds from `playbackRates`.
     */
    showSpeed?: boolean;

    /**
     * The speeds offered in the speed menu, as multiples of the normal speed:
     * `1` is normal speed, `2` is twice as fast.
     */
    playbackRates?: number[];

    /**
     * Shows a button that jumps to the start of the recording. It is the
     * first button in the row.
     */
    showStart?: boolean;

    /**
     * Shows two buttons, on both sides of Play, that jump back and forward
     * by `skipStep` seconds.
     */
    showSkip?: boolean;

    /**
     * How many seconds the skip buttons and the J and L keys jump back or
     * forward.
     */
    skipStep?: number;

    /**
     * Shows a button that jumps to the end of the recording. It is the last
     * button in the row.
     */
    showEnd?: boolean;

    /**
     * The size of the controls. `md` is a compact row for use with a mouse.
     * `touch` makes every button and the timeline's thumb a 44 px target,
     * easy to hit with a finger.
     */
    size?: 'md' | 'touch';

    /**
     * The name a screen reader announces for the player. Say what the
     * recording is, such as "Session recording". If it is not set, the
     * locale's word is used ("Recording" in English).
     */
    ariaLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    showSpeed: false,
    playbackRates: () => [0.5, 1, 1.5, 2],
    showStart: false,
    showSkip: false,
    skipStep: 10,
    showEnd: false,
    size: 'md',
    ariaLabel: undefined,
  });

  /**
   * The current position in the recording, in seconds. Bind it with
   * `v-model:current-time`. While the recording plays, the app moves it
   * forward. The player changes it when the user jumps to another place
   * with the timeline, a button or a key.
   */
  const currentTime = defineModel<number>('currentTime', { default: 0 });

  /**
   * Whether the recording is playing. Bind it with `v-model:playing`. The
   * player sets it when the user presses Play or Pause, and sets it to
   * `false` when `currentTime` reaches `duration`. The app plays the
   * recording while it is `true`.
   */
  const playing = defineModel<boolean>('playing', { default: false });

  /**
   * The speed chosen in the speed menu, as a multiple of the normal speed.
   * Bind it with `v-model:playback-rate`.
   */
  const playbackRate = defineModel<number>('playbackRate', { default: 1 });

  const locale = useLocale();
  const words = computed(() => locale.value.player);

  const total = computed(() =>
    Number.isFinite(props.duration) ? Math.max(0, props.duration) : 0,
  );

  const now = computed(() => {
    const value = currentTime.value;

    return Number.isFinite(value)
      ? Math.min(total.value, Math.max(0, value))
      : 0;
  });

  const ended = computed(
    () => total.value > 0 && now.value >= total.value && !playing.value,
  );

  // At the end the recording stops: the app's clock follows `playing`.
  watch(
    () => [currentTime.value, total.value] as const,
    ([time, length]) => {
      if (playing.value && length > 0 && time >= length) {
        playing.value = false;
      }
    },
  );

  function seek(time: number): void {
    currentTime.value = Math.min(total.value, Math.max(0, time));
  }

  /** Play or pause; at the end, Play starts again from the start. */
  function toggle(): void {
    if (ended.value) {
      currentTime.value = 0;
    }

    playing.value = !playing.value;
  }

  // ── Time, as shown and as read out ──

  const withHours = computed(() => total.value >= 3600);

  function clock(seconds: number): string {
    const whole = Math.floor(Math.max(0, seconds));
    const hours = Math.floor(whole / 3600);
    const minutes = Math.floor((whole % 3600) / 60);
    const rest = String(whole % 60).padStart(2, '0');

    return withHours.value
      ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}`
      : `${Math.floor(whole / 60)}:${rest}`;
  }

  function spoken(seconds: number): string {
    const whole = Math.floor(Math.max(0, seconds));

    return words.value.time(
      Math.floor(whole / 3600),
      Math.floor((whole % 3600) / 60),
      whole % 60,
    );
  }

  const position = (value: number) =>
    words.value.position(spoken(value), spoken(total.value));

  const playName = computed(() =>
    playing.value
      ? words.value.pause
      : ended.value
        ? words.value.replay
        : words.value.play,
  );

  // ── Speed ──

  const speedOpen = ref(false);

  const speedOptions = computed(() =>
    props.playbackRates.map((rate) => ({
      key: rate,
      label: words.value.rate(rate),
    })),
  );

  // ── Keys, wherever the focus is in the player ──

  function onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;

    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    const onThumb = target.getAttribute('role') === 'slider';
    const onButton = !onThumb && target.closest('button, a') !== null;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

    // A button keeps its own Space, and the arrows a menu button opens with.
    if (key === ' ' && onButton) {
      return;
    }

    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      if (onButton || event.shiftKey) {
        return;
      }

      seek(now.value + (key === 'ArrowRight' ? 5 : -5));
    } else if (key === ' ' || key === 'k') {
      toggle();
    } else if (key === 'j') {
      seek(now.value - props.skipStep);
    } else if (key === 'l') {
      seek(now.value + props.skipStep);
    } else if (/^[0-9]$/.test(key)) {
      seek((total.value * Number(key)) / 10);
    } else if (key === 'Home' && !onThumb) {
      seek(0);
    } else if (key === 'End' && !onThumb) {
      seek(total.value);
    } else {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
  }

  const crowded = computed(
    () =>
      Number(props.showStart) +
        Number(props.showEnd) +
        2 * Number(props.showSkip) >=
      2,
  );

  const buttonSize = computed(() => (props.size === 'touch' ? 'touch' : 'xs'));
</script>

<template>
  <div
    class="c-player"
    :class="{
      'c-player--touch': size === 'touch',
      'c-player--crowded': crowded,
    }"
    role="region"
    :aria-label="ariaLabel ?? words.label"
    @keydown.capture="onKeydown"
  >
    <div class="c-player__bar">
      <div class="c-player__buttons">
        <CButton
          v-if="showStart"
          variant="ghost"
          :size="buttonSize"
          icon="skip-start"
          :label="words.start"
          @click="seek(0)"
        />
        <CButton
          v-if="showSkip"
          variant="ghost"
          :size="buttonSize"
          icon="rewind"
          :label="words.back(skipStep)"
          @click="seek(now - skipStep)"
        />
        <CButton
          class="c-player__play"
          variant="solid"
          :size="buttonSize"
          :icon="playing ? 'pause' : ended ? 'skip-back' : 'play'"
          :label="playName"
          @click="toggle"
        />
        <CButton
          v-if="showSkip"
          variant="ghost"
          :size="buttonSize"
          icon="fast-forward"
          :label="words.forward(skipStep)"
          @click="seek(now + skipStep)"
        />
        <CButton
          v-if="showEnd"
          variant="ghost"
          :size="buttonSize"
          icon="skip-end"
          :label="words.end"
          @click="seek(total)"
        />
      </div>

      <CSlider
        class="c-player__timeline"
        :model-value="now"
        :min="0"
        :max="total"
        :step="0.1"
        :scale="false"
        :format="position"
        show-tooltip
        :format-tooltip="clock"
        :size="size"
        :aria-label="words.seek"
        @update:model-value="seek"
      />

      <span class="c-player__time">
        <span class="c-player__now">{{ clock(now) }}</span>
        / {{ clock(total) }}
      </span>

      <CDropdown
        v-if="showSpeed"
        v-model="playbackRate"
        v-model:show="speedOpen"
        :options="speedOptions"
        placement="top-end"
        :aria-label="words.speed"
      >
        <CButton
          class="c-player__speed"
          :size="buttonSize"
          :disclosure="speedOpen ? 'up' : 'down'"
        >
          <span class="c-visually-hidden">{{ words.speed }}</span>
          {{ words.rate(playbackRate) }}
        </CButton>
      </CDropdown>
    </div>
  </div>
</template>

<style scoped>
  /* The container the bar lays its row out by. */
  .c-player {
    display: flex;
    flex-direction: column;
    container-type: inline-size;
    width: 100%;
    min-width: 0;
    font-family: var(--font-sans);
  }

  .c-player__bar {
    display: flex;
    gap: var(--player-gap);
    align-items: center;
    min-width: 0;
    padding: var(--player-pad);
    background: var(--player-bar-bg);
    border: var(--player-bar-border);
    border-radius: var(--player-radius);
  }

  .c-player--touch .c-player__bar {
    gap: var(--player-gap-touch);
    padding: var(--player-pad-touch);
  }

  .c-player__buttons {
    display: flex;
    flex: none;
    gap: var(--space-1);
    align-items: center;
  }

  /* A thin line that thickens under the pointer, while dragged or
     focused, its thumb showing only then. */
  .c-player__timeline {
    --slider-rail-h: var(--player-rail-h);
    --slider-thumb-scale: 0;
    --slider-hover-band: var(--player-hover-band);

    flex: 1;
    min-width: 0;
  }

  .c-player__timeline:hover,
  .c-player__timeline:focus-within,
  .c-player__timeline.c-slider--dragging,
  .c-player--touch .c-player__timeline {
    --slider-rail-h: var(--player-rail-h-hover);
    --slider-thumb-scale: 1;
  }

  /* A finger does not hover: the thumb is always there. */
  @media (pointer: coarse) {
    .c-player__timeline {
      --slider-rail-h: var(--player-rail-h-hover);
      --slider-thumb-scale: 1;
    }
  }

  .c-player__time {
    flex: none;
    font-size: var(--d-text-meta);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    color: var(--player-time-fg);
  }

  .c-player__now {
    font-weight: var(--player-time-current-weight);
    color: var(--player-time-current-fg);
  }

  /* Narrow, with more than Play: the timeline and the time take the first
     row, the buttons and the speed the second. */
  @container (max-width: 480px) {
    .c-player--crowded .c-player__bar {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
    }

    .c-player--crowded .c-player__timeline {
      grid-row: 1;
      grid-column: 1;
    }

    .c-player--crowded .c-player__time {
      grid-row: 1;
      grid-column: 2;
    }

    .c-player--crowded .c-player__buttons {
      grid-row: 2;
      grid-column: 1;
    }

    .c-player--crowded .c-player__speed {
      grid-row: 2;
      grid-column: 2;
      justify-self: end;
    }
  }
</style>
