<script setup lang="ts">
  import { CTerminal } from '../../../src';
  import { fakeShell } from '../terminal-data';

  // In an app, the connection wraps a WebSocket to a shell on the server:
  //   send: (data) => socket.send(data)
  //   subscribe: (write) => { socket.onmessage = (e) => write(e.data); return () => socket.close(); }
  const connection = fakeShell();
</script>

<template>
  <CTerminal
    class="terminal-server"
    title="root@mon-stockholm-a"
    :connection="connection"
    :rows="10"
  />
</template>

<style scoped>
  .terminal-server {
    width: min(640px, 100%);
  }
</style>
