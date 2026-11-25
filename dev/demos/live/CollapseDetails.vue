<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CCollapseTransition } from '../../../src';

  const open = ref(false);
</script>

<template>
  <div class="details">
    <p class="details__lead">Rebalancing 14 placement groups.</p>

    <CCollapseTransition
      id="recovery-details"
      :show="open"
      class="details__body"
    >
      <p>
        Recovery runs at low priority, so client traffic keeps its share of the
        disks. Expected to finish in about 40 minutes.
      </p>
    </CCollapseTransition>

    <CButton
      variant="link"
      size="sm"
      :disclosure="open ? 'up' : 'down'"
      aria-controls="recovery-details"
      @click="open = !open"
    >
      {{ open ? 'Hide details' : 'Show details' }}
    </CButton>
  </div>
</template>

<style scoped>
  .details {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    width: min(420px, 100%);
    font-size: var(--fs-sm);
    line-height: 1.55;
  }

  .details__lead {
    margin: 0 0 var(--space-1);
    color: var(--fg-1);
  }

  .details__body {
    margin-bottom: var(--space-2);
  }

  .details__body p {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    color: var(--fg-2);
    background: var(--bg-deep);
    border-left: 2px solid var(--border-strong);
  }
</style>
