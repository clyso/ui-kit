<script setup lang="ts">
  import { CDiffView } from '../../../src';
  import { BUCKET_POLICY_BEFORE, POLICY_AFTER } from '../diff-data';

  // The policy saved again on Windows: every line now ends in CRLF.
  const savedOnWindows = POLICY_AFTER.replace(/\n/g, '\r\n');

  // The bucket policy as the API returns it, and with the newline an editor
  // adds at the end.
  const savedInEditor = `${BUCKET_POLICY_BEFORE}\n`;
</script>

<template>
  <div class="diff-line-breaks">
    <CDiffView
      :before="POLICY_AFTER"
      :after="savedOnWindows"
      language="yaml"
      title="replication-policy.yaml"
      breaks-text="Only the line endings differ: LF → CRLF"
    />
    <CDiffView
      :before="BUCKET_POLICY_BEFORE"
      :after="savedInEditor"
      language="json"
      title="backups-vienna · bucket policy"
      breaks-text="Only a newline at the end was added"
    />
  </div>
</template>

<style scoped>
  .diff-line-breaks {
    display: grid;
    gap: var(--space-4);
    width: 100%;
    max-width: 640px;
  }
</style>
