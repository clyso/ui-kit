<script setup lang="ts">
  import { ref } from 'vue';
  import { CAlert, CButton } from '../../../src';

  const invited = ref(true);
</script>

<template>
  <div class="alert-stack">
    <CAlert
      type="warning"
      title="Backups are 2 days behind"
    >
      Backup in Stockholm copies 198 MB/s, slower than Production writes.
      <template #actions>
        <CButton size="sm">View traffic</CButton>
        <CButton
          size="sm"
          variant="ghost"
          >Snooze for a day</CButton
        >
      </template>
    </CAlert>

    <CAlert
      v-model:show="invited"
      type="success"
      title="Your invitation was sent to Maria Lopez"
      closable
    >
      She can sign in once she accepts it.
    </CAlert>

    <div>
      <CButton
        size="sm"
        variant="link"
        @click="invited = true"
        >Show it again</CButton
      >
    </div>
  </div>
</template>

<style scoped>
  .alert-stack {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }
</style>
