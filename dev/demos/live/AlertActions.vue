<script setup lang="ts">
  import { ref } from 'vue';
  import { CAlert, CButton, useToast } from '../../../src';

  const toast = useToast();
  const invited = ref(true);
  const behind = ref(true);

  function viewTraffic(): void {
    toast.info({
      title: 'Production → Backup, last hour',
      description:
        'Production writes 240 MB/s; Backup in Stockholm copies 198 MB/s.',
    });
  }
</script>

<template>
  <div class="alert-stack">
    <CAlert
      v-model:show="behind"
      class="alert-stack__alert"
      color="warning"
      title="Backups are 2 days behind"
    >
      Backup in Stockholm copies 198 MB/s, slower than Production writes.
      <template #actions>
        <CButton
          size="sm"
          variant="tertiary"
          @click="viewTraffic"
          >View traffic</CButton
        >
        <CButton
          size="sm"
          variant="ghost"
          @click="behind = false"
          >Snooze for a day</CButton
        >
      </template>
    </CAlert>

    <CAlert
      v-model:show="invited"
      class="alert-stack__alert"
      color="success"
      title="Your invitation was sent to Maria Lopez"
      closable
    >
      She can sign in once she accepts it.
    </CAlert>

    <div>
      <CButton
        size="sm"
        variant="link"
        @click="
          invited = true;
          behind = true;
        "
        >Show them again</CButton
      >
    </div>
  </div>
</template>

<style scoped>
  /* The space under each alert is its own margin: it folds away with
     the alert. A gap on the stack would stay until the end, then jump. */
  .alert-stack {
    width: 100%;
  }

  .alert-stack__alert {
    margin-bottom: var(--space-3);
  }
</style>
