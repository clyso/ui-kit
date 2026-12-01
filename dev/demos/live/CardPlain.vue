<script setup lang="ts">
  import { CCard, CTag, CText } from '../../../src';
</script>

<template>
  <div class="card-plain">
    <CCard
      variant="plain"
      title="Production"
    >
      <template #extra>
        <CTag
          color="success"
          dot
          >Replicating</CTag
        >
      </template>
      <template #description>
        Copies every bucket to <CText strong>Backup</CText> in Stockholm, eight
        workers at a time.
      </template>
    </CCard>

    <CCard
      variant="plain"
      title="Getting started"
      description="Install the kit, wrap the app in CConfigProvider, and pick a theme."
    />
  </div>
</template>

<style scoped>
  .card-plain {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
    gap: var(--space-4);
    width: 100%;
  }
</style>
