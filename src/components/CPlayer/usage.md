**The app plays the recording; the player only controls it.** `CPlayer`
has no clock and no media of its own. Bind `current-time` and `playing`.
While `playing` is `true`, move the time forward with your own clock (or
follow a `<video>`), and draw the recording for the current time. The
player changes both values when the user presses Play or jumps to another
place, and sets `playing` to `false` when the time reaches `duration`.

```vue
<script setup lang="ts">
  import { onBeforeUnmount, ref, watch } from 'vue';
  import { CPlayer } from '@clyso/ui-kit';

  const duration = 95;
  const currentTime = ref(0);
  const playing = ref(false);
  const playbackRate = ref(1);

  let frame = 0;
  let last = 0;

  function tick(now: number) {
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
  <!-- the recording, drawn at `currentTime`, right above the player -->
  <CPlayer
    v-model:current-time="currentTime"
    v-model:playing="playing"
    v-model:playback-rate="playbackRate"
    :duration="duration"
    aria-label="Session recording"
    show-skip
    show-speed
  />
</template>
```

**With a `<video>`.** Put the player right under the video. Call `play()`
and `pause()` when `playing` changes. In `@update:current-time`, which fires
only when the user jumps, set `video.currentTime`. In
`@update:playback-rate`, set `video.playbackRate`. Update the value bound to
`:current-time` from the video's `timeupdate` event.

**Keys.** These keys work while the focus is anywhere in the player:

- Space or K plays and pauses. When the focus is on a button, Space presses
  that button instead.
- J and L jump back and forward by `skip-step` seconds.
- ← and → jump back and forward by 5 seconds.
- Home and End jump to the start and the end.
- 0 to 9 jump to 0–90 % of the recording.

Do not start playback automatically; let the user press Play.
