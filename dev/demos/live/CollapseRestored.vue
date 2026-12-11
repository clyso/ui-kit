<script setup lang="ts">
  import { nextTick, onMounted, ref } from 'vue';
  import { CButton, CCollapseTransition, CText } from '../../../src';

  // What the app stored on the reader's last visit, read once the page is up.
  const remembered = { poolDetails: true };

  const open = ref(false);
  const restoring = ref(true);

  // Opened by the page's own load: there at once. The reader's clicks slide.
  onMounted(async () => {
    open.value = remembered.poolDetails;
    await nextTick();
    restoring.value = false;
  });

  function toggle(): void {
    open.value = !open.value;
    remembered.poolDetails = open.value;
  }
</script>

<template>
  <div class="restored">
    <CText
      class="restored__lead"
      tag="p"
      tone="strong"
    >
      Pool rbd-prod: 3 replicas, 512 placement groups.
    </CText>

    <CCollapseTransition
      id="pool-details"
      :show="open"
      :disabled="restoring"
      class="restored__body"
    >
      <CText
        class="restored__note"
        tag="p"
      >
        Spread over 214 OSDs in 3 racks. 61% used, growing about 1% a week.
      </CText>
    </CCollapseTransition>

    <CButton
      variant="link"
      size="sm"
      :disclosure="open ? 'up' : 'down'"
      aria-controls="pool-details"
      @click="toggle"
    >
      {{ open ? 'Hide details' : 'Show details' }}
    </CButton>
  </div>
</template>

<style scoped>
  .restored {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    width: min(420px, 100%);
    line-height: 1.55;
  }

  .restored .restored__lead {
    margin: 0 0 var(--space-1);
  }

  .restored__body {
    margin-bottom: var(--space-2);
  }

  .restored__body .restored__note {
    padding: var(--space-3) var(--space-4);
    background: var(--bg-deep);
    border-left: 2px solid var(--border-strong);
  }
</style>
