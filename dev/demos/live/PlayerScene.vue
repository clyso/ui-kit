<script setup lang="ts">
  import { computed, onBeforeUnmount, useAttrs, watch } from 'vue';
  import { CPlayer } from '../../../src';

  // The playground's player with a clock behind it, as an app drives one:
  // while `playing`, the time moves at the chosen speed.
  defineOptions({ inheritAttrs: false });

  const props = withDefaults(
    defineProps<{
      duration?: number;
      currentTime?: number;
      playing?: boolean;
      playbackRate?: number;
    }>(),
    { duration: 0, currentTime: 0, playing: false, playbackRate: 1 },
  );

  const emit = defineEmits<{
    'update:currentTime': [time: number];
    'update:playing': [playing: boolean];
    'update:playbackRate': [rate: number];
  }>();

  const attrs = useAttrs();

  // Everything else the playground hands in, but its slot text.
  const bindings = computed(() => {
    const { text: _text, ...rest } = attrs;

    return rest;
  });

  let frame = 0;
  let last = 0;

  function tick(now: number): void {
    emit(
      'update:currentTime',
      Math.min(
        props.duration,
        props.currentTime + ((now - last) / 1000) * props.playbackRate,
      ),
    );
    last = now;
    frame = requestAnimationFrame(tick);
  }

  watch(
    () => props.playing,
    (on) => {
      cancelAnimationFrame(frame);

      if (on) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    },
    { immediate: true },
  );

  onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<template>
  <CPlayer
    v-bind="bindings"
    :duration="duration"
    :current-time="currentTime"
    :playing="playing"
    :playback-rate="playbackRate"
    @update:current-time="emit('update:currentTime', $event)"
    @update:playing="emit('update:playing', $event)"
    @update:playback-rate="emit('update:playbackRate', $event)"
  />
</template>
