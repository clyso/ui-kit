<script setup lang="ts">
  import { CTerminal } from '../../../src';
  import { completeCeph, runCeph } from '../terminal-data';

  // `runCeph` answers each command. In an app, it would call the API or the
  // CLI on the server and return what it printed.
</script>

<template>
  <CTerminal
    class="terminal-shell"
    title="ceph · stockholm-1"
    interactive
    :run="runCeph"
    :complete="completeCeph"
    :lines="['Type help to see what to try.']"
    :max-rows="16"
    input-label="Ceph command"
    searchable
    copyable
    clearable
  />
</template>

<style scoped>
  .terminal-shell {
    width: min(640px, 100%);
  }
</style>
