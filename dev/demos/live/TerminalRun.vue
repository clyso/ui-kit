<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { CButton, CTerminal, type TerminalLine } from '../../../src';

  // What the job prints, as it would arrive over a WebSocket: plain text with
  // the CLI's own ANSI colour codes. The terminal draws these colours with the
  // design system's palette.
  const OUTPUT = [
    '\u001b[2m[14:01:32] connecting to frankfurt-1…\u001b[0m \u001b[32mok\u001b[0m',
    '\u001b[2m[14:01:34] discovering buckets in scope…\u001b[0m',
    '[14:01:44] \u001b[32m✓\u001b[0m 1,847 buckets · 412 K objects · 847 GiB',
    '[14:02:18] \u001b[33m!\u001b[0m bucket \u001b[36mvideos-raw-2026\u001b[0m: 3 retries on object part-00412.bin',
    '[14:04:51] 212 / 847 GiB transferred · 398 MiB/s · ETA 27m 10s',
    '[14:08:22] 412 / 847 GiB transferred · 412 MiB/s · ETA 18m 02s',
    '[14:12:40] \u001b[31m✗\u001b[0m bucket \u001b[36mscratch-tmp\u001b[0m: access denied (s3:GetObject)',
    '[14:19:05] 847 / 847 GiB transferred · 405 MiB/s',
    '[14:19:06] \u001b[1;32m✓ done\u001b[0m · 1,846 of 1,847 buckets · 1 failed',
  ];

  const COMMAND: TerminalLine = {
    type: 'command',
    text: 'chorus replicate run --policy photos-frankfurt-to-stockholm',
  };

  const lines = ref<(string | TerminalLine)[]>([]);
  const running = ref(false);
  let timer: number | undefined;

  function run(): void {
    window.clearInterval(timer);
    lines.value = [COMMAND];
    running.value = true;

    let next = 0;

    timer = window.setInterval(() => {
      lines.value = [...lines.value, OUTPUT[next++]];

      if (next === OUTPUT.length) {
        window.clearInterval(timer);
        running.value = false;
      }
    }, 600);
  }

  run();
  onBeforeUnmount(() => window.clearInterval(timer));
</script>

<template>
  <div class="terminal-run">
    <CTerminal
      title="chorus replicate · ~/clyso"
      :lines="lines"
      :max-rows="8"
      searchable
      copyable
      downloadable="chorus-replicate.log"
    />
    <CButton
      size="sm"
      icon="refresh"
      :disabled="running"
      @click="run"
      >Run again</CButton
    >
  </div>
</template>

<style scoped>
  .terminal-run {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
    width: min(640px, 100%);
  }

  .terminal-run > :first-child {
    width: 100%;
  }
</style>
