<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, watch } from 'vue';
  import { CPlayer, CStack, CTerminal, type TerminalLine } from '../../../src';

  // A recorded terminal session. Each line comes with the second at which it
  // appeared.
  const RECORDING: { at: number; line: string | TerminalLine }[] = [
    { at: 0.5, line: { type: 'command', text: 'ceph osd out osd.14' } },
    { at: 1.4, line: 'marked out osd.14.' },
    { at: 4, line: { type: 'command', text: 'ceph -s | grep pgs' } },
    {
      at: 5,
      line: '    pgs: 412 active+clean, \u001b[33m36 active+remapped+backfilling\u001b[0m',
    },
    { at: 11, line: { type: 'command', text: 'ceph -s | grep pgs' } },
    {
      at: 12,
      line: '    pgs: 431 active+clean, \u001b[33m17 active+remapped+backfilling\u001b[0m',
    },
    { at: 19, line: { type: 'command', text: 'ceph -s | grep pgs' } },
    { at: 20, line: '    pgs: \u001b[32m448 active+clean\u001b[0m' },
    {
      at: 23,
      line: { type: 'command', text: 'ceph osd safe-to-destroy osd.14' },
    },
    {
      at: 24.5,
      line: '\u001b[32mOSD(s) 14 are safe to destroy without reducing data durability.\u001b[0m',
    },
  ];

  const duration = 27;
  const currentTime = ref(0);
  const playing = ref(false);
  const playbackRate = ref(1);

  // The terminal shows what was printed up to the current time.
  const lines = computed(() =>
    RECORDING.filter(({ at }) => at <= currentTime.value).map(
      ({ line }) => line,
    ),
  );

  // The app's clock. While the player is playing, the time moves forward at
  // the chosen speed. At the end, the player stops playing.
  let frame = 0;
  let last = 0;

  function tick(now: number): void {
    currentTime.value = Math.min(
      duration,
      currentTime.value + ((now - last) / 1000) * playbackRate.value,
    );
    last = now;
    frame = requestAnimationFrame(tick);
  }

  watch(playing, (on) => {
    cancelAnimationFrame(frame);

    if (on) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  });

  onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<template>
  <CStack
    gap="2"
    style="width: min(720px, 100%)"
  >
    <CTerminal
      title="ceph · stockholm-1"
      :lines="lines"
      :rows="10"
    />
    <CPlayer
      v-model:current-time="currentTime"
      v-model:playing="playing"
      v-model:playback-rate="playbackRate"
      :duration="duration"
      aria-label="Terminal recording: osd.14 taken out"
      show-skip
      :skip-step="5"
      show-speed
    />
  </CStack>
</template>
