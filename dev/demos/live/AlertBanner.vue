<script setup lang="ts">
  import { ref } from 'vue';
  import { CAlert, CButton, CHeader, CLogo } from '../../../src';

  const maintenance = ref(true);
</script>

<template>
  <div class="banner-stack">
    <!-- As in the app, where both go in CLayout's #header slot: the banner
         first, across the top of the window, the header under it. -->
    <div class="banner-scene">
      <CAlert
        v-model:show="maintenance"
        banner
        color="warning"
        title="Maintenance tonight from 22:00 to 23:00 CET"
        closable
      >
        Clusters stay readable; writes to Production pause for about 15 minutes
        while Ceph is upgraded to 18.2.4.
      </CAlert>
      <CHeader>
        <template #brand>
          <CLogo aria-label="CLYSO, home" />
        </template>
        <template #end>
          <CButton
            size="sm"
            icon="headset"
            >Support</CButton
          >
        </template>
      </CHeader>
    </div>

    <div>
      <CButton
        size="sm"
        variant="link"
        :disabled="maintenance"
        @click="maintenance = true"
        >Show it again</CButton
      >
    </div>
  </div>
</template>

<style scoped>
  .banner-stack {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  /* The top of a window, framed like a card. */
  .banner-scene {
    overflow: hidden;
    border: var(--card-frame);
    border-radius: var(--card-radius);
  }
</style>
