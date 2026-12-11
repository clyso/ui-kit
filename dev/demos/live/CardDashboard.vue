<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CBooleanIndicator,
    CButton,
    CCard,
    CDescriptionItem,
    CDescriptionList,
    CTag,
  } from '../../../src';

  const loading = ref(false);

  // The card shows the wait; the button stays as it is.
  function refresh(): void {
    // Not disabled while it runs: a disabled button drops the keyboard's
    // focus to the page. A press meanwhile does nothing.
    if (loading.value) {
      return;
    }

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
          color="success"
          dot
          >Healthy</CTag
        >
      </template>
      <CDescriptionList
        size="sm"
        label-placement="left"
      >
        <CDescriptionItem label="Version">Ceph 18.2.4</CDescriptionItem>
        <CDescriptionItem label="Nodes">12</CDescriptionItem>
        <CDescriptionItem label="Replication">
          <CBooleanIndicator
            :value="true"
            size="sm"
          />
        </CDescriptionItem>
      </CDescriptionList>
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
          @click="refresh"
        />
      </template>
      <CDescriptionList
        size="sm"
        label-placement="left"
      >
        <CDescriptionItem label="rbd">412 TiB</CDescriptionItem>
        <CDescriptionItem label="cephfs">128 TiB</CDescriptionItem>
        <CDescriptionItem label="rgw">847 TiB</CDescriptionItem>
      </CDescriptionList>
      <template #footer>
        <CButton
          variant="soft"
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

    <!-- Its content has not come yet: skeleton lines in its place. -->
    <CCard
      title="Health checks"
      meta="last 24 h"
      loading
    />
  </div>
</template>

<style scoped>
  .card-dashboard {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: var(--space-4);
    width: 100%;
  }

  .card-dashboard__end {
    margin-left: auto;
  }
</style>
