<script setup lang="ts">
  import { CButton, CHeatmap, CResult } from '../../../src';
</script>

<template>
  <div class="heatmap-states">
    <CHeatmap
      title="Replication volume · last 7 days · GiB"
      :data="[]"
      loading
    />
    <CHeatmap
      title="Replication volume · Vienna · last 7 days"
      :data="[]"
      empty-text="No replication from Vienna this week"
    />
    <CHeatmap
      title="Replication volume · Helsinki · last 7 days"
      :data="[]"
    >
      <template #empty>
        <CResult
          size="sm"
          icon="policies"
          title="No replication yet"
          description="Set up a policy to copy this cluster's buckets."
        >
          <template #actions>
            <CButton
              size="sm"
              icon="add"
              >Add policy</CButton
            >
          </template>
        </CResult>
      </template>
    </CHeatmap>
  </div>
</template>

<style scoped>
  .heatmap-states {
    display: grid;
    gap: var(--space-7);
    width: 100%;
    max-width: 640px;
  }
</style>
