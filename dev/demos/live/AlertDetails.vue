<script setup lang="ts">
  import { ref, useId } from 'vue';
  import { CAlert, CButton, CCollapseTransition } from '../../../src';

  const open = ref(false);
  const id = useId();
</script>

<template>
  <CAlert
    color="error"
    title="Upgrade failed on Staging"
  >
    Step 3 of 6 timed out after 10 minutes; nothing was lost.

    <!-- The details open above the toggle: it stays last, to hide them. -->
    <CCollapseTransition
      :id="id"
      class="alert-details__fold"
      :show="open"
    >
      <ul class="alert-details">
        <li>osd.12 on fra-07 did not come back after its restart.</li>
        <li>The monitors kept quorum; clients saw no errors.</li>
        <li>Request ID 7f3a-91c2, at 14:02 UTC.</li>
      </ul>
    </CCollapseTransition>

    <CButton
      class="alert-details__toggle"
      variant="link"
      size="sm"
      :disclosure="open ? 'up' : 'down'"
      :aria-controls="id"
      @click="open = !open"
      >{{ open ? 'Hide details' : 'Show details' }}</CButton
    >
  </CAlert>
</template>

<style scoped>
  /* The details stand apart from the text above, the toggle apart from
     both: three blocks, not one run of lines. */
  /* On the block that folds, so the space folds with it. */
  .alert-details__fold {
    margin-top: var(--space-3);
  }

  .alert-details {
    padding-left: var(--space-5);
    margin: 0;
  }

  .alert-details li + li {
    margin-top: var(--space-1);
  }

  .alert-details__toggle {
    display: flex;
    margin-top: var(--space-3);
  }
</style>
