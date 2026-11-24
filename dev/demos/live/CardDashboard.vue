<script setup lang="ts">
  import { ref } from 'vue';
  import { CBooleanIndicator, CButton, CCard, CTag } from '../../../src';

  const loading = ref(false);

  function refresh(): void {
    loading.value = true;
    window.setTimeout(() => (loading.value = false), 1200);
  }
</script>

<template>
  <div class="card-dashboard">
    <CCard
      title="Cluster"
      meta="ceph-prod-fra"
    >
      <template #extra>
        <CTag
          type="success"
          dot
          >Healthy</CTag
        >
      </template>
      <dl class="card-dashboard__facts">
        <dt>Version</dt>
        <dd>Ceph 18.2.4</dd>
        <dt>Nodes</dt>
        <dd>12</dd>
        <dt>Replication</dt>
        <dd>
          <CBooleanIndicator
            :value="true"
            size="sm"
          />
        </dd>
      </dl>
      <template #footer>Checked 2 min ago</template>
    </CCard>

    <CCard
      title="Pools"
      meta="3"
      :loading="loading"
    >
      <template #extra>
        <CButton
          variant="ghost"
          size="xs"
          icon="refresh"
          label="Refresh the pools"
          :loading="loading"
          @click="refresh"
        />
      </template>
      <dl class="card-dashboard__facts">
        <dt>rbd</dt>
        <dd>412 TiB</dd>
        <dt>cephfs</dt>
        <dd>128 TiB</dd>
        <dt>rgw</dt>
        <dd>847 TiB</dd>
      </dl>
      <template #footer>
        <CButton
          variant="tertiary"
          size="xs"
          icon="plus"
          >Add a pool</CButton
        >
        <CButton
          variant="link"
          class="card-dashboard__end"
          >View all</CButton
        >
      </template>
    </CCard>
  </div>
</template>

<style scoped>
  .card-dashboard {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: var(--space-4);
    width: 100%;
  }

  .card-dashboard__facts {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--space-2) var(--space-4);
    margin: 0;
    font-size: var(--fs-sm);
  }

  .card-dashboard__facts dt {
    color: var(--fg-3);
  }

  .card-dashboard__facts dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
    color: var(--fg-1);
  }

  .card-dashboard__end {
    margin-left: auto;
  }
</style>
