<script setup lang="ts">
  import { CAlert, CButton, CText } from '../../../src';
</script>

<template>
  <div class="alert-stack">
    <CAlert
      color="info"
      title="Rebalancing after adding node-07"
    >
      Placement groups move to the new disks; reads may be slower for about 2
      hours.
      <template #actions>
        <CButton
          size="sm"
          variant="soft"
          >View progress</CButton
        >
        <CButton
          size="sm"
          variant="ghost"
          >Pause</CButton
        >
      </template>
    </CAlert>

    <CAlert
      color="success"
      title="Upgrade to 18.2.4 finished"
    >
      All 12 nodes run the new version and report healthy.
      <template #actions>
        <CButton
          size="sm"
          variant="soft"
          >View report</CButton
        >
        <CButton
          size="sm"
          variant="ghost"
          >Release notes</CButton
        >
      </template>
    </CAlert>

    <CAlert
      color="error"
      title="Scrub found 3 inconsistent objects"
    >
      In pool <CText strong>rbd-prod</CText>, on osd.14. Reads of them may
      return old data until they are repaired.
      <template #actions>
        <CButton
          size="sm"
          variant="soft"
          icon="refresh"
          >Repair</CButton
        >
        <CButton
          size="sm"
          variant="ghost"
          >Show objects</CButton
        >
        <CButton
          size="sm"
          variant="ghost"
          color="neutral"
          >Copy report</CButton
        >
      </template>
    </CAlert>

    <CAlert
      color="neutral"
      title="Scrubbing is paused for maintenance"
    >
      It resumes by itself at 06:00.
      <template #actions>
        <CButton
          size="sm"
          variant="soft"
          >Resume now</CButton
        >
      </template>
    </CAlert>
  </div>
</template>

<style scoped>
  .alert-stack {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }
</style>
