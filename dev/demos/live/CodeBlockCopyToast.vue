<script setup lang="ts">
  import { CCodeBlock, useToast } from '../../../src';

  const toast = useToast();

  const COMMAND = 'ceph osd pool set rbd-ssd size 3';

  function copied(): void {
    toast.success({
      title: 'Command copied',
      description: 'Run it on a node with the admin keyring.',
    });
  }
</script>

<template>
  <CCodeBlock
    class="code-block-copy-toast"
    :code="COMMAND"
    language="shell"
    title="Keep three replicas"
    @copy="copied"
  />
</template>

<style scoped>
  .code-block-copy-toast {
    width: min(560px, 100%);
  }
</style>
