<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CCollapseTransition, CText } from '../../../src';

  const open = ref(false);
</script>

<template>
  <div class="details">
    <CText
      class="details__lead"
      tag="p"
      tone="strong"
    >
      Rebalancing 14 placement groups.
    </CText>

    <CCollapseTransition
      id="recovery-details"
      :show="open"
      class="details__body"
    >
      <CText
        class="details__note"
        tag="p"
      >
        Recovery runs at low priority, so client traffic keeps its share of the
        disks. Expected to finish in about 40 minutes.
      </CText>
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
    line-height: 1.55;
  }

  .details .details__lead {
    margin: 0 0 var(--space-1);
  }

  .details__body {
    margin-bottom: var(--space-2);
  }

  .details__body .details__note {
    padding: var(--space-3) var(--space-4);
    background: var(--bg-deep);
    border-left: 2px solid var(--border-strong);
  }
</style>
