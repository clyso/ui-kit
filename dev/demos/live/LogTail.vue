<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { CButton, CLogViewer } from '../../../src';
  import { logLine, logLines } from '../log-data';

  const lines = ref(logLines(40));
  const follow = ref(true);
  const running = ref(true);
  let next = 40;

  // Your log stream (a WebSocket, server-sent events). This one writes a
  // line or two every 700 ms.
  const timer = window.setInterval(() => {
    if (running.value) {
      lines.value = [...lines.value, logLine(next++), logLine(next++)];
    }
  }, 700);

  onBeforeUnmount(() => window.clearInterval(timer));
</script>

<template>
  <CLogViewer
    v-model:follow="follow"
    :lines="lines"
    aria-label="Migration Frankfurt → Stockholm"
  >
    <template #actions>
      <CButton
        size="sm"
        variant="ghost"
        :icon="running ? 'pause' : 'play'"
        @click="running = !running"
        >{{ running ? 'Pause' : 'Resume' }}</CButton
      >
    </template>
  </CLogViewer>
</template>
